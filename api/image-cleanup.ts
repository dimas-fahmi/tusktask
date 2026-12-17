import { del, list } from "@vercel/blob";
import { handleSchedule } from "@vercel/schedules";
import { consola } from "consola";

import { getEnv } from "@/src/app/env";
import { nidb } from "@/src/db";
import { formatUTC } from "@/src/utils/date";
import { getMediaUrlFromPathComponent } from "@/src/utils/vercelBlobURL";

const logger = consola.withTag("IMAGE-CLEANUP");

const OPTS = {
  token: getEnv("VERCEL_BLOB_RW_TOKEN"),
  storeId: getEnv("NEXT_PUBLIC_VERCEL_BLOB_ID"),
} as const;

const CONFIG = {
  // Set to false to actually delete blobs.
  dryRun: false,

  // Only clean images older than this many complete UTC days.
  retentionDays: 2,
} as const;

export const POST = handleSchedule(async (metadata) => {
  logger.info("Starting scheduled cleanup", {
    schedule: metadata.name,
    scheduledAt: metadata.scheduledAt.toISOString(),
  });

  await cleanup(metadata.scheduledAt);

  logger.info("Scheduled cleanup completed");
});

type CleanupSummary = {
  prefix: string;
  databaseRecords: number;
  blobsScanned: number;
  blobsPreserved: number;
  blobsDeleted: number;
  blobsWouldDelete: number;
  deletionFailures: number;
};

async function cleanup(scheduledAt: Date) {
  if (Number.isNaN(scheduledAt.getTime())) {
    throw new Error("Invalid scheduledAt date");
  }

  // Calculate the target UTC day.
  const startDate = new Date(scheduledAt);

  startDate.setUTCHours(0, 0, 0, 0);
  startDate.setUTCDate(startDate.getUTCDate() - CONFIG.retentionDays);

  const endDate = new Date(startDate);
  endDate.setUTCDate(endDate.getUTCDate() + 1);

  const formattedDate = formatUTC(startDate);

  const prefix = `${getEnv("NEXT_PUBLIC_APP_NAME")}/images/${formattedDate.string}/`;

  const summary: CleanupSummary = {
    prefix,
    databaseRecords: 0,
    blobsScanned: 0,
    blobsPreserved: 0,
    blobsDeleted: 0,
    blobsWouldDelete: 0,
    deletionFailures: 0,
  };

  logger.info("Preparing cleanup", {
    prefix,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    dryRun: CONFIG.dryRun,
  });

  // IMPORTANT:
  // If this query fails, execution stops before any deletion.
  const records = await nidb.query.image.findMany({
    where: {
      createdAt: {
        gte: startDate,
        lt: endDate,
      },
    },
  });

  summary.databaseRecords = records.length;

  if (!records.length) {
    logger.info(
      `No image upload recorded at ${formattedDate.string}, cleanup job finished.`,
      summary,
    );
    return summary;
  }

  // Build the complete manifest before touching Blob storage.
  const manifest = new Set<string>();

  for (const record of records) {
    manifest.add(
      getMediaUrlFromPathComponent(
        "image",
        {
          date: record.date,
          month: record.month,
          year: record.year,
        },
        record.id,
      ),
    );
  }

  logger.info("Manifest created", {
    records: records.length,
    uniqueImages: manifest.size,
  });

  // Paginate through every blob belonging to this date.
  let cursor: string | undefined;
  let hasMore = true;
  let page = 0;

  const seenCursors = new Set<string>();
  const deletionErrors: string[] = [];

  while (hasMore) {
    page++;

    const result = await list({
      ...OPTS,
      prefix,
      cursor,
    });

    logger.info("Processing Blob page", {
      page,
      blobs: result.blobs.length,
      hasMore: result.hasMore,
    });

    for (const blob of result.blobs) {
      summary.blobsScanned++;

      // Additional protection against deleting outside our prefix.
      if (!blob.pathname.startsWith(prefix)) {
        throw new Error(
          `Blob outside expected prefix returned: ${blob.pathname}`,
        );
      }

      // Preserve every image referenced by the database.
      if (manifest.has(blob.url)) {
        summary.blobsPreserved++;
        continue;
      }

      if (CONFIG.dryRun) {
        summary.blobsWouldDelete++;

        logger.info("DRY RUN: Would delete orphaned image", {
          url: blob.url,
        });

        continue;
      }

      try {
        // Sequential deletion intentionally.
        await del(blob.url, OPTS);

        summary.blobsDeleted++;

        logger.info("Deleted orphaned image", {
          url: blob.url,
        });
      } catch (error) {
        summary.deletionFailures++;

        const message = error instanceof Error ? error.message : String(error);

        deletionErrors.push(`${blob.url}: ${message}`);

        logger.error("Failed to delete blob", {
          url: blob.url,
          error: message,
        });
      }
    }

    hasMore = result.hasMore;

    if (hasMore) {
      if (!result.cursor || seenCursors.has(result.cursor)) {
        throw new Error("Invalid or repeated pagination cursor");
      }

      seenCursors.add(result.cursor);
      cursor = result.cursor;
    }
  }

  logger.info("Cleanup summary", summary);

  // Report failures to the scheduler.
  if (deletionErrors.length > 0) {
    throw new Error(
      `Failed to delete ${deletionErrors.length} blobs:\n` +
        deletionErrors.join("\n"),
    );
  }

  return summary;
}
