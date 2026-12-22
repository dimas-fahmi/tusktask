"use client";

import { useTranslations } from "next-intl";
import { SOCIAL_PROVIDER_ENTRIES, SocialProviderName } from "@/src/auth/social";
import { RenderBlock } from "..";
import SocialAccount, { SocialAccountProps } from "../items/SocialAccount";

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
    <RenderBlock
      title={hideTitle ? undefined : t("common.social_account.plural")}
      renderedItems={items.map((item) => (
        <SocialAccount key={item.name} {...item} />
      ))}
    />
  );
};
export default ConnectedAccountsSetting;
