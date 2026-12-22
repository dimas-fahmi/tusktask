"use client";

import { IconPlus } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { authClient } from "@/src/auth/client";
import { getQueryClient } from "@/src/lib/trpc/client/client";
import { SettingItemButton, SettingItemInfo } from "..";

const NewPasskeySettingItem = () => {
  const t = useTranslations();

  const qc = getQueryClient();

  return (
    <SettingItemButton
      onClick={async () => {
        await authClient.passkey.addPasskey(
          {},
          {
            onSuccess() {
              qc.invalidateQueries({
                queryKey: ["passkeys"],
              });
            },
          },
        );
      }}
    >
      <SettingItemInfo icon={IconPlus} name={t("common.new_passkey")} />
    </SettingItemButton>
  );
};
export default NewPasskeySettingItem;
