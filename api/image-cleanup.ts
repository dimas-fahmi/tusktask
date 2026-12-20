import { handleSchedule } from "@vercel/schedules";

export const POST = handleSchedule(async (metadata) => {
  const cleanup = (await import("@/src/lib/schedules/image-cleanup"))
    .imageCleanup;
  await cleanup(metadata.scheduledAt);
});
