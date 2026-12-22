"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { SOCIAL_PROVIDER_ENTRIES } from "@/src/auth/social";
import { Setting } from "..";
import SocialAccount from "../items/SocialAccount";

const ConnectedAccountsSetting = ({
  hideTitle = false,
}: {
  hideTitle?: boolean;
}) => {
  const t = useTranslations();
  const [isPending, setIsPending] = useState(false);

  return (
    <Setting title={!hideTitle ? t("common.social_account.plural") : undefined}>
      {SOCIAL_PROVIDER_ENTRIES.map(([key, item]) => (
        <SocialAccount
          key={key}
          icon={item.icon}
          name={key}
          isPending={isPending}
          setIsPending={setIsPending}
        />
      ))}
    </Setting>
  );
};
export default ConnectedAccountsSetting;
