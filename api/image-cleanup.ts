import { handleSchedule } from "@vercel/schedules";
import { consola } from "consola";

export const POST = handleSchedule(async (metadata) => {
  consola
    .withTag("INFO")
    .log(
      `Running ${metadata.name}, schedule for ${metadata.scheduledAt.toISOString()}`,
    );

  await cleanup();
});

async function cleanup() {
  console.log("Hello from cleanup");
}
