"use client";

import { useTranslations } from "next-intl";
import { useMyData } from "@/src/hooks/useMyData";
import { Setting } from "..";
import SignOutSettingItem from "../items/SignOut";

const AccountSettings = ({ hideTitle }: { hideTitle?: boolean }) => {
  const { data: myData } = useMyData();

  const t = useTranslations();

  return (
    !!myData && (
      <Setting title={!hideTitle ? t("common.account") : undefined}>
        <SignOutSettingItem />
      </Setting>
    )
  );
};
export default AccountSettings;
