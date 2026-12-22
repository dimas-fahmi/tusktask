"use client";

import { useTranslations } from "next-intl";
import { Setting } from "..";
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
    <Setting title={!hideTitle ? t("common.personalization") : undefined}>
      <ColorTheme />
      <NotificationSoundSettingItem />
      <SoundEffectSettingItem />
    </Setting>
  );
};
export default PersonalizationSettings;
