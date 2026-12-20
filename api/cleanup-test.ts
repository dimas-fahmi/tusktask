import { handleSchedule } from "@vercel/schedules";

export const POST = handleSchedule(async (metadata) => {
  console.log(
    `Running ${metadata.name}, scheduled for ${metadata.scheduledAt.toISOString()}`,
  );
});
