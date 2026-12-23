"use client";

import { IconLockPassword } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { use2FA } from "@/src/hooks/use2FA";
import { useGetPasskeys } from "@/src/hooks/useGetPasskeys";
import { useMyData } from "@/src/hooks/useMyData";
import { Badge } from "@/src/ui/shadcn/components/ui/badge";
import { Toaster } from "@/src/utils/clientOnly/triggerToast";
import {
  SettingChevronRight,
  SettingItemAction,
  SettingItemButton,
  SettingItemInfo,
} from "..";

const TOTPSettingItem = () => {
  const t = useTranslations();

  const { data: myData } = useMyData();

  const { data: passkeys } = useGetPasskeys();

  const { handleBackupCode: _, handleSetup2FA, handleGetTOTP_URI } = use2FA();

  return (
    <SettingItemButton
      onClick={async () => {
        if (!myData) return;

        if (!Array.isArray(passkeys) || !passkeys?.length) {
          new Toaster({
            title: t("alert.setup_passkey_for_totp.title"),
            description: t("alert.setup_passkey_for_totp.desc"),
            trigger: true,
          });
          return;
        }

        if (!myData.twoFactorEnabled) {
          handleSetup2FA();
        } else {
          handleGetTOTP_URI();
        }
      }}
    >
      <SettingItemInfo
        icon={IconLockPassword}
        name={t("common.my_authenticator")}
      />
      <SettingItemAction>
        {myData?.twoFactorEnabled === true && (
          <Badge className="me-1">{t("common.verified")}</Badge>
        )}
        <SettingChevronRight />
      </SettingItemAction>
    </SettingItemButton>
  );
};
export default TOTPSettingItem;
