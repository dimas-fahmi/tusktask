import { TRPCError } from "@trpc/server";
import { type PutBlobResult, put } from "@vercel/blob";
import { consola } from "consola";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getEnv } from "@/src/app/env";
import IMG_CONFIG, { isValidRawFormat } from "@/src/app/image/config";
import { idb } from "@/src/db";
import { image } from "@/src/db/schema/t-image";
import { user } from "@/src/db/schema/t-user";
import { etm } from "@/src/i18n/errorTranslation/init";
import { formatBytes } from "@/src/utils/formatBytes";
import { constructMediaPathComponent } from "@/src/utils/vercelBlobURL";
import { deleteAvatarData } from "../../actions/deleteAvatarData";
import { sessionRequiredPlugin } from "../../plugins/sessionRequired";
import { createBaseProcedure } from "../../server/init";

export const updateMyAvatarProc = createBaseProcedure
  .concat(sessionRequiredPlugin().mainProc)
  .input(z.instanceof(FormData))
  .mutation(async (opts) => {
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

    const img = new Bun.Image(await inputBlob.arrayBuffer());

    let metadata: Bun.Image.Metadata;

    try {
      metadata = await img.metadata();
    } catch (error) {
      console.error(error);

      throw new TRPCError({
        code: "BAD_REQUEST",
        message: etm.file_unable_to_read.construct(),
      });
    }

    if (!isValidRawFormat(metadata.format)) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: etm.file_format_unsupported.construct(
          IMG_CONFIG.format.raw.join(", "),
        ),
      });
    }

    const webp = await img
      .webp({
        quality: 80,
      })
      .blob();

    const mediaPathComp = constructMediaPathComponent("image");

    let uploaded: PutBlobResult | undefined;

    try {
      uploaded = await idb.transaction(async (tx) => {
        if (currentUser.image) {
          await deleteAvatarData(currentUser, tx);
        }

        const [record] = await tx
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
          .returning()
          .catch((reason) => {
            consola
              .withTag("PROCESS")
              .error(
                "updateMyAvatar: Failed to create an image record",
                reason,
              );
            throw new Error("Unknown error while creating image record");
          });

        const uploaded = await put(
          `${mediaPathComp.path}/${record.id}.webp`,
          webp,
          {
            access: "public",
            token: getEnv("VERCEL_BLOB_RW_TOKEN"),
            storeId: getEnv("NEXT_PUBLIC_VERCEL_BLOB_ID"),
          },
        ).catch((reason) => {
          consola
            .withTag("PROCESS")
            .error(
              "updateMyAvatar: Failed to upload file to storage, storage's or connection's fault.",
              reason,
            );

          throw new Error(etm.unknown_error.construct());
        });

        await tx
          .update(image)
          .set({
            src: record.src !== uploaded.url ? uploaded.url : undefined,
          })
          .catch((reason) => {
            consola
              .withTag("PROCESS")
              .error(
                "updateMyAvatar: Failed to update image record after upload process",
                reason,
              );
          });

        await tx
          .update(user)
          .set({
            image: uploaded.url,
            isImageInStorage: true,
          })
          .where(eq(user.id, currentUser.id))
          .catch((reason) => {
            consola
              .withTag("PROCESS")
              .error(
                "updateMyAvatar: Failed to update user's personal data after image upload process.",
                reason,
              );
          });

        return uploaded;
      });

      if (!uploaded) throw new Error("Unknown error while uploading");
    } catch (error) {
      console.error(error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: etm.unknown_error.construct(),
      });
    }

    return uploaded;
  });
