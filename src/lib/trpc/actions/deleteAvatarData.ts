import { del } from "@vercel/blob";
import { consola } from "consola";
import { eq } from "drizzle-orm";
import { getEnv } from "@/src/app/env";
import { AppError } from "@/src/app/error";
import type { User } from "@/src/auth";
import type { AsyncTransaction } from "@/src/db";
import { image } from "@/src/db/schema/t-image";
import { etm } from "@/src/i18n/errorTranslation/init";

export async function deleteAvatarData(
  currentUser: User,
  tx: AsyncTransaction,
): Promise<true> {
  if (!currentUser.image || !currentUser.isImageInStorage) return true;

  const storedImageData = await tx.query.image
    .findFirst({
      where: {
        src: {
          eq: currentUser.image,
        },
      },
    })
    .catch((err) => {
      console.error(
        "Failed to fetch image data: required for image deletion",
        err,
      );
      throw new AppError(etm.unknown_error.construct());
    });

  if (storedImageData) {
    if (storedImageData.userId === currentUser.id) {
      await tx
        .update(image)
        .set({ deletedAt: new Date() })
        .where(eq(image.id, storedImageData.id))
        .catch((err) => {
          consola
            .withTag("PROCESS")
            .error(
              "deleteAvatarData: Failed to mark image to be deleted, required for image deletion from storage.",
              err,
            );

          throw new AppError(etm.unknown_error.construct());
        });

      await del(currentUser.image, {
        token: getEnv("VERCEL_BLOB_RW_TOKEN"),
      }).catch((reason) => {
        consola
          .withTag("PROCESS")
          .error(
            "deleteAvatarData: Failed to delete image from storage, storage's or connection's fault.",
            reason,
          );

        throw new AppError(etm.unknown_error.construct());
      });

      await tx
        .delete(image)
        .where(eq(image.id, storedImageData.id))
        .catch((err) => {
          consola
            .withTag("PROCESS")
            .warn(
              "deleteAvatarData: Failed to delete image record from database, passed to garbace collection",
              err,
            );
        });
    }
  }

  return true;
}
