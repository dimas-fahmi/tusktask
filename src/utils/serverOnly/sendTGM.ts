import { consola } from "consola";
import { getEnv } from "@/src/app/env";
import { getTGMBotURL } from "../telegramBot";

type InlineKeyboardButton = {
  text: string;
} & (
  | { url: string }
  | { callback_data: string }
  | { web_app: { url: string } }
  | { login_url: { url: string } }
  | { switch_inline_query: string }
  | { switch_inline_query_current_chat: string }
  | { pay: true }
);

export type TGM_InlineKeyboard = InlineKeyboardButton[][];

const logger = consola.withTag("sendTGM");

export async function sendTGM({
  message,
  inlineKeyboard,
  parse_mode,
  shouldThrow = true,
}: {
  parse_mode?: "HTML" | "Markdown" | "MarkdownV2";
  message: string;
  inlineKeyboard?: TGM_InlineKeyboard;
  shouldThrow?: boolean;
}) {
  logger.info("sendTGM called, sending message to devTeam.");

  const url = getTGMBotURL("sendMessage");
  const CHAT_ID = getEnv("TGM_DEVTEAM_GROUP_ID");

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text: message,
      parse_mode: parse_mode ?? "HTML",
      disable_web_page_preview: true,
      reply_markup: {
        inline_keyboard: inlineKeyboard,
      },
    }),
  });

  const result = await response.json();

  if (!response.ok || !result.ok) {
    console.error("ERROR?", result, response);
    if (shouldThrow) {
      throw new Error("Telegram API Unknown Error", result);
    }
  }

  logger.info("Message sent to devTeam group.");
}
