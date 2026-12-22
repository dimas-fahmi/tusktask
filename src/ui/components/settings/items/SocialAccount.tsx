"use client";

import type { TablerIcon } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { getEnv } from "@/src/app/env";
import { authClient } from "@/src/auth/client";
import type { SocialProviderName } from "@/src/auth/social";
import { useGetAccounts } from "@/src/hooks/useGetAccounts";
import { getQueryClient } from "@/src/lib/trpc/client/client";
import { Button } from "@/src/ui/shadcn/components/ui/button";
import { Toaster } from "@/src/utils/clientOnly/triggerToast";
import { SettingItem, SettingItemAction, SettingItemInfo } from "..";

export type SocialAccountProps = {
  icon: TablerIcon;
  name: SocialProviderName;
  isPending?: boolean;
  setIsPending?: (pending: boolean) => void;
};

const SocialAccount = ({ icon, name, ...props }: SocialAccountProps) => {
  const t = useTranslations();

  const toast = new Toaster({
    title: t("error.generic"),
    trigger: false,
  });

  const [_isPending, _setIsPending] = useState(false);
  const isPending = props?.isPending ?? _isPending;
  const setIsPending = props?.setIsPending ?? _setIsPending;

  const { data: _accounts, queryKey } = useGetAccounts();
  const qc = getQueryClient();

  const accounts = _accounts ?? [];

  const thisProvider = accounts.find((a) => a.providerId === name);
  const isConnected = !!thisProvider;
  const id = thisProvider?.id;

  const isLastProvider = accounts.length < 2 && isConnected;

  return (
    <SettingItem>
      <SettingItemInfo {...{ icon, name }} />

      <SettingItemAction>
        <Button
          variant={isConnected ? "destructive" : "outline"}
          size={"sm"}
          disabled={isPending}
          onClick={async () => {
            if (isLastProvider) {
              new Toaster({
                title: t("alert.cant_unlink_last_account.title"),
                description: t("alert.cant_unlink_last_account.desc"),
                trigger: true,
              });
              return;
            }

            setIsPending(true);

            if (isConnected && id) {
              await authClient.unlinkAccount(
                {
                  accountId: id,
                },
                {
                  onError() {
                    toast.trigger();
                  },
                  async onSuccess() {
                    qc.invalidateQueries({ queryKey });
                  },
                },
              );
            }

            if (!isConnected) {
              await authClient.linkSocial(
                {
                  provider: name,
                  callbackURL: `${getEnv("NEXT_PUBLIC_APP_URL")}/app/settings/signin`,
                },
                {
                  onError() {
                    toast.trigger();
                  },
                },
              );
            }

            setIsPending(false);
          }}
        >
          {!isConnected ? t("common.link") : t("common.unlink")}
        </Button>
      </SettingItemAction>
    </SettingItem>
  );
};
export default SocialAccount;
