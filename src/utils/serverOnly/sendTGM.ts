import * as Sentry from "@sentry/nextjs";
import { getEnv } from "@/src/app/env";
import { AppError } from "@/src/app/error";
import { etm } from "@/src/i18n/errorTranslation/init";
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

export async function sendTGM({
  message,
  inlineKeyboard,
  parse_mode: _parse_mode,
  shouldThrow = false,
}: {
  parse_mode?: "HTML" | "Markdown" | "MarkdownV2";
  message: string;
  inlineKeyboard?: TGM_InlineKeyboard;
  shouldThrow?: boolean;
}) {
  await Sentry.withScope(async (scope) => {
    scope.setTag("function", "sendTGM");
    scope.setTag("operation", "sending-telegram");
    scope.setTag("step", "Initialization");

    const url = getTGMBotURL("sendMessage");
    const CHAT_ID = getEnv("TGM_DEVTEAM_GROUP_ID");

    scope.setTag("step", "Sending request");

    const parse_mode = _parse_mode ?? "HTML";

    scope.addBreadcrumb({
      category: "devteam_telegram_integration",
      message: "Sending request to telegram, method: sendMessage",
      data: {
        message,
        inlineKeyboard,
        parse_mode,
      },
    });

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: message,
        parse_mode,
        disable_web_page_preview: true,
        reply_markup: {
          inline_keyboard: inlineKeyboard,
        },
      }),
    });

    let result: unknown;

    try {
      scope.setTag("step", "Parsing response");

      scope.addBreadcrumb({
        category: "devteam_telegram_integration",
        message: "Parsing response from telegram",
        data: {
          response,
        },
      });

      result = await response.json();
    } catch (error) {
      scope.captureException(error);
      if (shouldThrow) {
        throw new AppError(etm.unknown_error.construct());
      }
    }

    scope.setTag("step", "Validating response");

    scope.addBreadcrumb({
      category: "devteam_telegram_integration",
      message: "Validating response from telegram",
      data: {
        result,
      },
    });

    if (!response.ok || !(result as { ok?: boolean })?.ok) {
      scope.captureMessage("Negative response from telegram API", "error", {
        data: {
          response,
          result,
        },
      });
      if (shouldThrow) {
        throw new Error("Telegram API Unknown Error");
      }
    }
  });
}
