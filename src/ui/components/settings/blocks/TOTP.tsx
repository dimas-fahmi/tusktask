"use client";

import { useTranslations } from "next-intl";
import { Setting } from "..";
import TOTPSettingItem from "../items/TOTP";

const TOTPSetting = ({ hideTitle }: { hideTitle?: boolean }) => {
  const t = useTranslations();

  return (
    <Setting title={!hideTitle ? t("common.authenticator") : undefined}>
      <TOTPSettingItem />
    </Setting>
  );
};
export default TOTPSetting;
