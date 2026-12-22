"use client";

import type { TablerIcon } from "@tabler/icons-react";
import type { Account } from "better-auth";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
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
};

const SocialAccount = ({ icon, name }: SocialAccountProps) => {
  const t = useTranslations();

  const [isPending, setIsPending] = useState(false);

  const toast = new Toaster({
    title: t("error.unknown_error"),
    trigger: false,
  });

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
          disabled={isPending || isLastProvider}
          onClick={async () => {
            if (isLastProvider) return;

            if (isConnected && id) {
              await authClient.unlinkAccount(
                {
                  accountId: id,
                },
                {
                  onRequest() {
                    setIsPending(true);
                  },
                  onError() {
                    toast.trigger();
                    setIsPending(false);
                  },
                  async onSuccess() {
                    qc.invalidateQueries({ queryKey });
                    setIsPending(false);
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
                  onRequest() {
                    setIsPending(true);
                  },
                  onError() {
                    toast.trigger();
                    setIsPending(false);
                  },
                },
              );
            }
          }}
        >
          {isConnected ? "Remove" : "Connect"}
        </Button>
      </SettingItemAction>
    </SettingItem>
  );
};
export default SocialAccount;
