"use client";

import { useTranslations } from "next-intl";
import { useMyData } from "@/src/hooks/useMyData";
import { RenderBlock } from "..";
import SignOutSettingItem from "../items/SignOut";

const AccountSettings = () => {
  const { data: myData } = useMyData();

  const t = useTranslations();

  return (
    !!myData && (
      <RenderBlock title={t("common.Account")} items={[SignOutSettingItem]} />
    )
  );
};
export default AccountSettings;
