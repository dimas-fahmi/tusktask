import { del } from "@vercel/blob";
import { consola } from "consola";
import { eq } from "drizzle-orm";
import { getEnv } from "../app/env";
import { idb } from "../db";
import { image } from "../db/schema/t-image";

const TAG = "deleteDevImages" as const;

async function main() {
  await idb.transaction(async (tx) => {
    consola
      .withTag(TAG)
      .info("Setting stored development images deletedAt to now.");

    const images = await tx
      .update(image)
      .set({
        deletedAt: new Date(),
      })
      .where(eq(image.isLocalDevelopment, true))
      .returning()
      .catch((reason) => {
        consola.withTag(TAG).error("Failed to set deletedAt");
        throw new Error(reason);
      });

    consola.withTag(TAG).info("Deleting images from storage.");

    const urls = images.flatMap((img) => img.src);

    if (!urls.length) {
      consola.withTag(TAG).success("No image to be deleted");
      return;
    }

    await del(urls, {
      token: getEnv("VERCEL_BLOB_RW_TOKEN"),
    }).catch((reason) => {
      consola.withTag(TAG).error("Failed to delete images from store", reason);
    });

    consola.withTag(TAG).info("Deleting images records from database.");
    await tx
      .delete(image)
      .where(eq(image.isLocalDevelopment, true))
      .catch((reason) => {
        consola
          .withTag(TAG)
          .error(
            "Failed to delete image records from databse, passed to GC.",
            reason,
          );
      });
    consola.withTag(TAG).success("Images deleted.");
    return;
  });

  return;
}

main();
