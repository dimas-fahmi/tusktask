import * as Sentry from "@sentry/nextjs";
import { del, list } from "@vercel/blob";
import { type NextRequest, NextResponse } from "next/server";
import { prettifyError, z } from "zod";
import { getEnv } from "@/src/app/env";
import { isErrorWithMsg } from "@/src/app/error";
import { ApiError } from "@/src/app/error/apiError";
import { nidb } from "@/src/db";
import { etm, protoValidator } from "@/src/i18n/errorTranslation/init";
import { tgm_bot_alert } from "@/src/lib/tgm/bots/template/alert";
import { formatUTC } from "@/src/utils/date";
import {
  sendTGM,
  type TGM_InlineKeyboard,
} from "@/src/utils/serverOnly/sendTGM";

type Summary = {
  records: number;
  manifest: number;
  deletionPool: number;
  startDate: Date;
  prefix: string;
  images: number;
};

const fileName = "app/api/system/dic/route.ts" as const;

const inlineKeyboard: TGM_InlineKeyboard = [
  [{ text: "Schedules", url: "https://console.cron-job.org/jobs" }],
  [{ text: "Repository", url: "https://github.com/dimas-fahmi/tusktask" }],
  [
    {
      text: "Deployment",
      url: "https://vercel.com/dimas-fahmis-projects/tusktask",
    },
  ],
];

const OPERATION_SLUG = "daily-image-cleanup" as const;

async function cleanup(req: NextRequest) {
  const apiKey = req.headers.get("x-api-key");

  if (apiKey !== getEnv("CJ_DIC_KEY")) {
    await sendTGM({
      message: tgm_bot_alert({
        title: "TuskTask - Image Cleanup Job Report",
        description:
          "A request to start a cleanup job is failed because of an invalid api_key",
        fileName,
      }),
      inlineKeyboard,
    });

    throw new ApiError(etm.unauthorized.construct(), 401);
  }

  const _body = await req.json();

  const {
    data: body,
    success: bodyCheckSuccess,
    error: bodyCheckError,
  } = z
    .object({
      startAt: z.coerce.date().optional(),
      gracePeriod: z.number().optional(),
    })
    .safeParse(_body);

  if (!bodyCheckSuccess) {
    await sendTGM({
      message: tgm_bot_alert({
        title: "TuskTask - Image Cleanup Job Report",
        description: `
HOLD FAST GENTLEMAN!

This cleanup job has failed because a bad request.

Zod Said: ${prettifyError(bodyCheckError)}`,
        fileName,
      }),
      inlineKeyboard,
    });

    throw new ApiError(etm.bad_request.construct(), 400);
  }

  const gracePeriod = body?.gracePeriod ?? 2;

  const startDate = body?.startAt ? new Date(body.startAt) : new Date();
  startDate.setUTCDate(startDate.getUTCDate() - gracePeriod);
  startDate.setUTCHours(0, 0, 0, 0);

  const endDate = new Date(startDate);
  endDate.setUTCDate(endDate.getUTCDate() + 1);

  const prefix = formatUTC(startDate);

  const records = await nidb.query.image.findMany({
    where: {
      createdAt: {
        gte: startDate,
        lt: endDate,
      },
    },
    columns: {
      src: true,
    },
  });

  const summary: Summary = {
    deletionPool: 0,
    manifest: 0,
    records: records.length,
    prefix: prefix.string,
    startDate: startDate,
    images: 0,
  };

  const manifest = new Set<string>(
    records.flatMap((r) => r.src ?? []).filter(Boolean),
  );

  summary.manifest = manifest.size;

  const imageList: string[] = [];

  let hasMore: boolean = true;
  let cursor: string | undefined;

  while (hasMore) {
    const listResult = await list({
      storeId: getEnv("NEXT_PUBLIC_VERCEL_BLOB_ID"),
      token: getEnv("VERCEL_BLOB_RW_TOKEN"),
      cursor,
      prefix: prefix.string,
    });

    listResult.blobs.forEach((blob) => {
      imageList.push(blob.url);
    });

    hasMore = listResult.hasMore;
    cursor = listResult.cursor;
  }

  summary.images = imageList.length;

  const deletionPool: string[] = [];

  for (const image of imageList) {
    if (manifest.has(image)) {
      continue;
    }

    deletionPool.push(image);
  }

  summary.deletionPool = deletionPool.length;

  if (!deletionPool.length) {
    await sendTGM({
      message: tgm_bot_alert({
        title: "TuskTask - Image Cleanup Job Report",
        description: `
Cleanup job ended with no error. ${imageList.length} image(s) scanned, all referred by the manifest, nothing to be deleted.`,
        fileName,
      }),
      inlineKeyboard,
    });

    return NextResponse.json(
      {
        error: false,
        message: `${imageList.length} image(s) scanned, nothing to be deleted.`,
        summary,
      },
      { status: 200 },
    );
  }

  try {
    await del(deletionPool, {
      storeId: getEnv("NEXT_PUBLIC_VERCEL_BLOB_ID"),
      token: getEnv("VERCEL_BLOB_RW_TOKEN"),
    });
  } catch (error) {
    console.error("system-dic, unknown error: ", error);

    await sendTGM({
      message: tgm_bot_alert({
        title: "TuskTask - Image Cleanup Job Report",
        description: `
HOLD FAST GENTLEMAN!

This cleanup job ended with a fatal error, deletion failed. Found ${deletionPool.length} image(s) to be deleted, and it failed!

`,
        fileName,
      }),
      inlineKeyboard,
    });

    throw new ApiError(etm.unknown_error.construct(), 500);
  }

  await sendTGM({
    message: tgm_bot_alert({
      title: "TuskTask - Image Cleanup Job Report",
      description: `
As smooth as a butter gentleman!

This cleanup job ended with no errors and successfully deleted orphaned file(s).

Fetched ${records.length} image(s) from database.

With ${manifest.size} manifest size.

Scanned ${imageList.length} image(s) from storage.

Deleted ${deletionPool.length} orphaned files.

`,
      fileName,
    }),
    inlineKeyboard,
  });

  return NextResponse.json(
    {
      error: false,
      message: ` Total ${imageList.length} image(s) scanned. ${deletionPool.length} image(s) deleted.`,
      summary,
    },
    {
      status: 200,
    },
  );
}

export async function POST(req: NextRequest) {
  return await Sentry.withMonitor(
    OPERATION_SLUG,
    async () => {
      Sentry.captureCheckIn({
        monitorSlug: OPERATION_SLUG,
        status: "in_progress",
      });

      let response: NextResponse<{
        error: boolean;
        message: string;
        summary: Summary | null;
      }>;

      try {
        response = await cleanup(req);
      } catch (error) {
        Sentry.captureCheckIn({
          monitorSlug: OPERATION_SLUG,
          status: "error",
        });

        return NextResponse.json({
          error: true,
          message:
            isErrorWithMsg(error) && protoValidator(error?.message)
              ? error?.message
              : etm.unknown_error.construct(),
        });
      }

      return response;
    },
    {
      schedule: {
        type: "crontab",
        value: "0 0 * * *",
      },
      timezone: "Asia/Jakarta",
      checkinMargin: 10,
      maxRuntime: 2,
    },
  );
}
