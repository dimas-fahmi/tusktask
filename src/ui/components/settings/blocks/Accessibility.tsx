"use client";

import { useTranslations } from "next-intl";
import { RenderBlock } from "..";
import LocaleSettingItem from "../items/Locale";

const AccessibilitySettings = ({
  hideTitle = false,
}: {
  hideTitle?: boolean;
}) => {
  const t = useTranslations();

  return (
    <RenderBlock
      title={hideTitle ? undefined : t("common.accessibility")}
      items={[LocaleSettingItem]}
    />
  );
};
export default AccessibilitySettings;
