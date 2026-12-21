import * as Sentry from "@sentry/nextjs";
import { del } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { getEnv } from "@/src/app/env";
import { AppError } from "@/src/app/error";
import type { User } from "@/src/auth";
import type { AsyncTransaction } from "@/src/db";
import { type ImageSelectType, image } from "@/src/db/schema/t-image";
import { etm } from "@/src/i18n/errorTranslation/init";

export async function deleteAvatarData(
  currentUser: User,
  tx: AsyncTransaction,
): Promise<true> {
  return await Sentry.withScope(async (scope): Promise<true> => {
    scope.setTag("function", "deleteAvatarData");

    scope.setUser({
      id: currentUser.id,
    });

    if (!currentUser.image || !currentUser.isImageInStorage) return true;

    scope.addBreadcrumb({
      category: "image-deletion",
      level: "info",
      message: "Fetching avatar image data.",
    });

    let storedImageData:
      | Pick<ImageSelectType, "src" | "userId" | "id">
      | undefined;

    try {
      scope.setTag("step", "Fetch image data from database");
      storedImageData = await tx.query.image.findFirst({
        where: {
          src: {
            eq: currentUser.image,
          },
        },
        columns: {
          id: true,
          src: true,
          userId: true,
        },
      });
    } catch (error) {
      scope.captureException(error);
      throw new AppError(etm.unknown_error.construct());
    }

    if (!storedImageData) {
      return true;
    }

    if (storedImageData.userId !== currentUser.id) {
      return true;
    }

    try {
      scope.setTag("step", "Deleting image from storage");
      await del(currentUser.image, {
        token: getEnv("VERCEL_BLOB_RW_TOKEN"),
      });
    } catch (error) {
      scope.captureException(error);
      throw new AppError(etm.unknown_error.construct());
    }

    try {
      scope.setTag("step", "Deleting image record from database");
      await tx.delete(image).where(eq(image.id, storedImageData.id));
    } catch (error) {
      scope.captureException(error);
      throw new AppError(etm.unknown_error.construct());
    }

    return true;
  });
}
