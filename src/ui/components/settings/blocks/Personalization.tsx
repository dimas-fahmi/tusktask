"use client";

import { useTranslations } from "next-intl";
import { RenderBlock } from "..";
import ColorTheme from "../items/ColorTheme";
import NotificationSoundSettingItem from "../items/NotificationSound";
import SoundEffectSettingItem from "../items/SoundEffect";

const PersonalizationSettings = ({
  hideTitle = false,
}: {
  hideTitle?: boolean;
}) => {
  const t = useTranslations();

  return (
    <RenderBlock
      title={hideTitle ? undefined : t("common.personalization")}
      items={[ColorTheme, NotificationSoundSettingItem, SoundEffectSettingItem]}
    />
  );
};
export default PersonalizationSettings;
