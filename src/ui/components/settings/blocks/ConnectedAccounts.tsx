"use client";

import { useTranslations } from "next-intl";
import { SOCIAL_PROVIDER_ENTRIES } from "@/src/auth/social";
import { Setting } from "..";
import SocialAccount, { type SocialAccountProps } from "../items/SocialAccount";

const ConnectedAccountsSetting = ({
  hideTitle = false,
}: {
  hideTitle?: boolean;
}) => {
  const t = useTranslations();

  const items: SocialAccountProps[] = SOCIAL_PROVIDER_ENTRIES.map(
    ([key, item]) => ({
      icon: item.icon,
      name: key,
    }),
  );

  return (
    <Setting title={!hideTitle ? t("common.social_account.plural") : undefined}>
      {items.map((item) => (
        <SocialAccount key={item.name} {...item} />
      ))}
    </Setting>
  );
};
export default ConnectedAccountsSetting;
