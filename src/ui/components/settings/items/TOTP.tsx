"use client";

import { IconLockPassword } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useShallow } from "zustand/shallow";
import { authClient } from "@/src/auth/client";
import { useConfirmationDialog } from "@/src/hooks/useConfirmationDialog";
import { useGetPasskeys } from "@/src/hooks/useGetPasskeys";
import { useMyData } from "@/src/hooks/useMyData";
import { useTOTP } from "@/src/hooks/useTOTP";
import { Toaster } from "@/src/utils/clientOnly/triggerToast";
import { CopyableText } from "../../ui/CopyableText";
import {
  SettingChevronRight,
  SettingItemAction,
  SettingItemButton,
  SettingItemInfo,
} from "..";

const TOTPSettingItem = () => {
  const t = useTranslations();

  const openTOTP = useTOTP((s) => s.openDialog);

  const { data: myData } = useMyData();

  const { data: passkeys } = useGetPasskeys();

  const toast = new Toaster({
    title: t("error.generic"),
  });

  const [openCD, resetCD] = useConfirmationDialog(
    useShallow((s) => [s.openDialog, s.reset]),
  );

  const handleBackupCode = (code: string, uri: string) => {
    openCD({
      title: t("alert.backup_code_alert.title"),
      desc: t("alert.backup_code_alert.desc"),
      body: <CopyableText wrap text={code} />,
      positiveButtonProps: {
        onClick() {
          setTimeout(() => {
            openTOTP(uri);
          }, 300);
        },
      },
      negativeButtonProps: {
        className: "hidden",
      },
      delayPositive: 3000,
    });
  };

  const handleSetup2FA = () => {
    openCD({
      title: t("common.two_factor_auth"),
      desc: t("common.two_factor_auth_desc"),
      positiveButtonProps: {
        onClick: async () => {
          const { data, error } = await authClient.twoFactor.enable({
            method: "totp",
            password: "",
          });

          if (error) {
            toast.update({
              description: error?.message,
              trigger: true,
            });
          } else {
            resetCD();
            setTimeout(() => {
              if (data.method === "totp") {
                handleBackupCode(`${data.backupCodes}`, data.totpURI);
              } else {
                toast.trigger();
              }
            }, 300);
          }
        },
      },
    });
  };

  const handleGetTOTP_URI = async () => {
    await authClient.signIn.passkey({
      fetchOptions: {
        onError() {
          toast.trigger();
        },
        async onSuccess() {
          const { data, error } = await authClient.twoFactor.getTotpUri({});

          if (error) {
            alert(error?.message);
            toast.trigger();
          } else {
            openTOTP(data?.totpURI);
          }
        },
      },
    });
  };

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
        <SettingChevronRight />
      </SettingItemAction>
    </SettingItemButton>
  );
};
export default TOTPSettingItem;
