import { del, list } from "@vercel/blob";
import { type NextRequest, NextResponse } from "next/server";
import { prettifyError, z } from "zod";
import { getEnv } from "@/src/app/env";
import { nidb } from "@/src/db";
import { formatUTC } from "@/src/utils/date";

type Summary = {
  records: number;
  manifest: number;
  deletionPool: number;
  startDate: Date;
  prefix: string;
  images: number;
};

export async function POST(req: NextRequest) {
  const apiKey = req.headers.get("x-api-key");

  if (apiKey !== getEnv("CJ_DIC_KEY")) {
    return NextResponse.json(
      {
        error: true,
        message: "Missing or invalid api_key",
        summary: null,
      },
      {
        status: 401,
      },
    );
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
    return NextResponse.json(
      {
        error: true,
        message: prettifyError(bodyCheckError),
        summary: null,
      },
      {
        status: 400,
      },
    );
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

  if (!records.length) {
    return NextResponse.json(
      {
        error: false,
        message: "No upload manifest found.",
        summary,
      },
      {
        status: 200,
      },
    );
  }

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
    return NextResponse.json(
      {
        error: true,
        message: "Unknown error when deleting image(s) from storage",
        summary,
      },
      {
        status: 500,
      },
    );
  }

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
