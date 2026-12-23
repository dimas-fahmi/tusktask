import type { _Translator } from "next-intl";
import type { AttributionChannel } from "@/src/app/attribution";
import type { Messages } from "../definition";

export function getAttribution(
  t: _Translator<Messages, never>,
  key: AttributionChannel,
): { title: string; desc: string } {
  switch (key) {
    case "advertisement":
      return {
        title: t("attribution.advertisement.title"),
        desc: t("attribution.advertisement.desc"),
      };
    case "search_engine":
      return {
        title: t("attribution.search_engine.title"),
        desc: t("attribution.search_engine.desc"),
      };
    case "social_media":
      return {
        title: t("attribution.social_media.title"),
        desc: t("attribution.social_media.desc"),
      };
    case "word_of_mouth":
      return {
        title: t("attribution.word_of_mouth.title"),
        desc: t("attribution.word_of_mouth.desc"),
      };
  }
}
