import { tgm_bot_alert } from "../lib/tgm/bots/template/alert";
import { sendTGM } from "../utils/serverOnly/sendTGM";

async function main() {
  await sendTGM({
    message: tgm_bot_alert({
      title: "Image Cleanup Job Report",
      description: "Starting job as scheduled.",
      fileName: "api/image-cleanup.ts",
    }),
  });
}

main().catch((reason) => {
  console.log(reason);
});
