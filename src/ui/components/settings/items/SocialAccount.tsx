"use client";

import { TablerIcon } from "@tabler/icons-react";
import { Account } from "better-auth";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { getEnv } from "@/src/app/env";
import { authClient } from "@/src/auth/client";
import { SocialProviderName } from "@/src/auth/social";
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

  const [accounts, setAccounts] = useState<Account[]>([]);

  const toast = new Toaster({
    title: t("error.unknown_error"),
    trigger: false,
  });

  useEffect(() => {
    async function getAccounts() {
      const { data: accounts, error } = await authClient.listAccounts();

      if (Array.isArray(accounts)) {
        setAccounts(accounts);
      }

      if (error) {
        toast.trigger();
      }
    }

    getAccounts();
  }, [toast]);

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
                    setIsPending(false);
                  },
                  async onSuccess() {
                    setIsPending(false);
                    const { data: accounts } = await authClient.listAccounts();
                    if (Array.isArray(accounts)) {
                      setAccounts(accounts);
                    }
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
