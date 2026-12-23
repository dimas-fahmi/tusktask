"use client";

import { useTranslations } from "next-intl";
import { useCallback } from "react";
import type { AttributionChannel } from "../app/attribution";
import type { ColorThemeId } from "../app/colorTheme";
import type { ViewLayout } from "../app/data/viewLayout";
import type { SupportedLocale } from "../i18n";
import type { PriorityLabel } from "../utils/getTaskPriorityLabel";

export const useDynamicTranslation = () => {
  const t = useTranslations();

  const getAttributionChannel = useCallback(
    (key: AttributionChannel): { title: string; desc: string; ps: string } => {
      switch (key) {
        case "advertisement":
          return {
            title: t("attribution.advertisement.title"),
            desc: t("attribution.advertisement.desc"),
            ps: t("attribution.advertisement.ps"),
          };
        case "search_engine":
          return {
            title: t("attribution.search_engine.title"),
            desc: t("attribution.search_engine.desc"),
            ps: t("attribution.search_engine.ps"),
          };
        case "social_media":
          return {
            title: t("attribution.social_media.title"),
            desc: t("attribution.social_media.desc"),
            ps: t("attribution.social_media.ps"),
          };
        case "word_of_mouth":
          return {
            title: t("attribution.word_of_mouth.title"),
            desc: t("attribution.word_of_mouth.desc"),
            ps: t("attribution.word_of_mouth.ps"),
          };
      }
    },
    [t],
  );

  const getColorTheme = useCallback(
    (key: ColorThemeId): { name: string } => {
      switch (key) {
        case "dark":
          return {
            name: t("common.dark"),
          };
        case "default":
          return {
            name: t("common.default"),
          };
      }
    },
    [t],
  );

  const getLocale = useCallback(
    (key: SupportedLocale): string => {
      switch (key) {
        case "en":
          return t("common.locales_en");
        case "id":
          return t("common.locales_id");
      }
    },
    [t],
  );

  const getViewLayout = useCallback(
    (key: ViewLayout): string => {
      switch (key) {
        case "kanban":
          return t("common.view_layout_kanban");
        case "list":
          return t("common.view_layout_list");
      }
    },
    [t],
  );

  const getPriority = useCallback(
    (
      key: PriorityLabel,
    ): {
      long: string;
      short: string;
    } => {
      switch (key) {
        case "urgent":
          return {
            long: t("common.priority_urgent"),
            short: t("common.urgent"),
          };
        case "high":
          return {
            long: t("common.priority_high"),
            short: t("common.high"),
          };
        case "medium":
          return {
            long: t("common.priority_medium"),
            short: t("common.medium"),
          };
        case "low":
          return {
            long: t("common.priority_low"),
            short: t("common.low"),
          };

        case "trivial":
          return {
            long: t("common.priority_trivial"),
            short: t("common.trivial"),
          };
      }
    },
    [t],
  );

  return {
    getAttributionChannel,
    getColorTheme,
    getLocale,
    getViewLayout,
    getPriority,
  };
};
