import { handleSchedule } from "@vercel/schedules";

export const POST = handleSchedule(async (metadata) => {
  console.log(
    `Running ${metadata.name}, scheduled for ${metadata.scheduledAt.toISOString()}`,
  );

  const { cleanup } = await import("../src/lib/schedules/cleanup");

  await cleanup(metadata.scheduledAt);
});
