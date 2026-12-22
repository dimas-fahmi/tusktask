"use client";

import { getAuthenticatorName, type Passkey } from "@better-auth/passkey";
import { IconLock } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { authClient } from "@/src/auth/client";
import { getQueryClient } from "@/src/lib/trpc/client/client";
import { Button } from "@/src/ui/shadcn/components/ui/button";
import { SettingItem, SettingItemAction, SettingItemInfo } from "..";

const PasskeySettingItem = ({ passkey }: { passkey: Passkey }) => {
  const t = useTranslations();
  const [isPending, setIsPending] = useState(false);

  const name =
    passkey.name ||
    getAuthenticatorName(passkey.aaguid) ||
    t("common.untitled");

  const qc = getQueryClient();

  return (
    <SettingItem>
      <SettingItemInfo icon={IconLock} name={name} />
      <SettingItemAction>
        <Button
          type="button"
          variant={"destructive"}
          disabled={isPending}
          onClick={async () => {
            await authClient.passkey.deletePasskey(
              {
                id: passkey.id,
              },
              {
                onRequest() {
                  setIsPending(true);
                },
                onError() {
                  setIsPending(false);
                },
                async onSuccess() {
                  qc.invalidateQueries({
                    queryKey: ["passkeys"],
                  });
                  setIsPending(false);
                },
              },
            );
          }}
        >
          {t("common.delete")}
        </Button>
      </SettingItemAction>
    </SettingItem>
  );
};
export default PasskeySettingItem;
