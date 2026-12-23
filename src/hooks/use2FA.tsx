"use client";

import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { useShallow } from "zustand/react/shallow";
import { authClient } from "../auth/client";
// import { getQueryClient } from "../lib/trpc/client/client";
import { CopyableText } from "../ui/components/ui/CopyableText";
import { Toaster } from "../utils/clientOnly/triggerToast";
import { useConfirmationDialog } from "./useConfirmationDialog";
// import { useMyData } from "./useMyData";
import { useTOTP } from "./useTOTP";
// import { useVerifyTOTP } from "./useVerifyTOTP";

export const use2FA = () => {
  const t = useTranslations();

  const toast = new Toaster({
    title: t("error.generic"),
  });

  const failedPasskeyVerToast = new Toaster({
    title: t("alert.passkey_verification_required.title"),
    description: t("alert.passkey_verification_required.desc"),
  });

  const [openCD, resetCD] = useConfirmationDialog(
    useShallow((s) => [s.openDialog, s.reset]),
  );

  // const { queryKey: myDataQK } = useMyData();
  // const qc = getQueryClient();

  const openTOTP = useTOTP((s) => s.openDialog);

  const handleBackupCode = useCallback(
    (code: string, uri: string) => {
      openCD({
        title: t("alert.backup_code_alert.title"),
        desc: t("alert.backup_code_alert.desc"),
        body: <CopyableText wrap text={code} />,
        positiveButtonProps: {
          children: t("common.i_saved_the_code"),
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
    },
    [openCD, openTOTP, t],
  );

  // const openVTOTP = useVerifyTOTP((s) => s.openDialog);

  const handleSetup2FA = useCallback(async () => {
    openCD({
      title: t("common.two_factor_auth"),
      desc: t("common.two_factor_auth_desc"),
      positiveButtonProps: {
        onClick: async () => {
          const { error: signinError } = await authClient.signIn.passkey();

          if (signinError) {
            failedPasskeyVerToast.trigger();
            return;
          }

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
  }, [resetCD, handleBackupCode, openCD, t, toast, failedPasskeyVerToast]);

  const handleGetTOTP_URI = useCallback(async () => {
    await authClient.signIn.passkey({
      fetchOptions: {
        onError() {
          failedPasskeyVerToast.trigger();
        },
        async onSuccess() {
          const { data, error } = await authClient.twoFactor.getTotpUri({});

          if (error) {
            toast.trigger();
          } else {
            openTOTP(data?.totpURI);
          }
        },
      },
    });
  }, [toast, openTOTP, failedPasskeyVerToast]);

  return {
    handleBackupCode,
    handleSetup2FA,
    handleGetTOTP_URI,
  };
};
