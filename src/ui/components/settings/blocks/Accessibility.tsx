"use client";

import { useTranslations } from "next-intl";
import { Setting } from "..";
import LocaleSettingItem from "../items/Locale";

const AccessibilitySettings = ({
  hideTitle = false,
}: {
  hideTitle?: boolean;
}) => {
  const t = useTranslations();

  return (
    <Setting title={!hideTitle ? t("common.accessibility") : undefined}>
      <LocaleSettingItem />
    </Setting>
  );
};
export default AccessibilitySettings;
