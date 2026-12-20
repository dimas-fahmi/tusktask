import { handleSchedule } from "@vercel/schedules";
import { imageCleanup } from "@/src/lib/schedules/image-cleanup";

export const POST = handleSchedule(async (metadata) => {
  await imageCleanup(metadata.scheduledAt);
});
