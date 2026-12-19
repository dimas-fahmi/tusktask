import { getEnv } from "../app/env";

const TGM_BASE = "https://api.telegram.org" as const;

export const TGM_BOT_METHODS = ["getMe", "sendMessage"] as const;

export type TGM_BOT_METHOD = (typeof TGM_BOT_METHODS)[number];

export function getTGMBotURL(method: TGM_BOT_METHOD | "@CONCAT_IT"): string {
  const token = getEnv("TGMBOT_TOKEN_ALERTBOT");

  const url = `${TGM_BASE}/bot${token}`;

  if (method === "@CONCAT_IT") {
    return url;
  }

  if (!TGM_BOT_METHODS.includes(method)) {
    throw new Error(`Invalid TGM_BOT method: ${method}`);
  }

  return `${url}/${method}`;
}
