import * as Sentry from "@sentry/nextjs";
import { TRPCError } from "@trpc/server";
import { type PutBlobResult, put } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getEnv } from "@/src/app/env";
import IMG_CONFIG, { isValidRawFormat } from "@/src/app/image/config";
import { idb, nidb } from "@/src/db";
import { type ImageSelectType, image } from "@/src/db/schema/t-image";
import { user } from "@/src/db/schema/t-user";
import { etm, getProto } from "@/src/i18n/errorTranslation/init";
import { formatBytes } from "@/src/utils/formatBytes";
import { constructMediaPathComponent } from "@/src/utils/vercelBlobURL";
import { deleteAvatarData } from "../../actions/deleteAvatarData";
import { sessionRequiredPlugin } from "../../plugins/sessionRequired";
import { createBaseProcedure } from "../../server/init";

export const updateMyAvatarProc = createBaseProcedure
  .concat(sessionRequiredPlugin().mainProc)
  .input(z.instanceof(FormData))
  .mutation(async (opts) => {
    return await Sentry.withScope(async (scope) => {
      scope.setTag("operation", "update-user-avatar");
      scope.setTag("function", "updateMyAvatar");

      scope.setTag("step", "Initialization");

      const { ctx, input } = opts;
      const currentUser = ctx.session.user;

      const inputBlob = input.get("blob") as Blob;

      if (!inputBlob) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: etm.missing_parameter.construct("blob"),
        });
      }

      if (inputBlob.size > IMG_CONFIG.category.avatar.final_size) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: etm.file_too_large.construct(
            formatBytes(IMG_CONFIG.category.avatar.final_size),
          ),
        });
      }

      let img: Bun.Image;

      try {
        scope.setTag("step", "Decoding image");
        img = new Bun.Image(await inputBlob.arrayBuffer());
      } catch (error) {
        scope.captureException(error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: etm.unknown_error.construct(),
        });
      }

      let metadata: Bun.Image.Metadata;

      try {
        scope.setTag("step", "Extracting image metadata");
        metadata = await img.metadata();
      } catch (error) {
        scope.captureException(error);
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: etm.file_unable_to_read.construct(),
        });
      }

      scope.setTag("step", "Validating raw image format");

      if (!isValidRawFormat(metadata.format)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: etm.file_format_unsupported.construct(
            IMG_CONFIG.format.raw.join(", "),
          ),
        });
      }

      let webp: Blob;

      try {
        scope.setTag("step", "Encoding image to blob.");
        webp = await img
          .webp({
            quality: 80,
          })
          .blob();
      } catch (error) {
        scope.captureException(error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: etm.unknown_error.construct(),
        });
      }

      scope.setTag("step", "Preparing upload");
      const mediaPathComp = constructMediaPathComponent("image");

      let record: ImageSelectType;

      try {
        record = await idb.transaction(async () => {
          scope.setTag("step", "Creating image record");
          const [result] = await nidb
            .insert(image)
            .values({
              date: mediaPathComp.utc_component.date,
              month: mediaPathComp.utc_component.month,
              year: mediaPathComp.utc_component.year,

              format: webp.type,
              size: webp.size,
              height: metadata.height,
              width: metadata.width,

              userId: currentUser.id,

              createdAt: mediaPathComp.createdAt,
            })
            .returning();

          scope.setTag("step", "Deleting old avatar");
          await deleteAvatarData(currentUser, idb);

          return result;
        });
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: getProto({ error }),
        });
      }

      let uploaded: PutBlobResult;

      try {
        scope.setTag("step", "Uploading image to storage");
        uploaded = await put(`${mediaPathComp.path}/${record.id}.webp`, webp, {
          access: "public",
          token: getEnv("VERCEL_BLOB_RW_TOKEN"),
          storeId: getEnv("NEXT_PUBLIC_VERCEL_BLOB_ID"),
        });
      } catch (error) {
        scope.captureException(error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: etm.unknown_error.construct(),
        });
      }

      try {
        scope.setTag("step", "Updating database records after upload process.");
        await Promise.all([
          nidb
            .update(user)
            .set({
              image: uploaded.url,
              isImageInStorage: true,
            })
            .where(eq(user.id, currentUser.id)),
          nidb
            .update(image)
            .set({
              src: uploaded.url,
            })
            .where(eq(image.id, record.id)),
        ]);
      } catch (error) {
        scope.captureException(error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: etm.unknown_error.construct(),
        });
      }

      return uploaded;
    });
  });
