"use client";

import { IconLock } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import route from "@/src/app/route";
import { authClient } from "@/src/auth/client";
import { useErrorTranslation } from "@/src/hooks/useErrorTranslation";
import { useMyData } from "@/src/hooks/useMyData";
import { etm } from "@/src/i18n/errorTranslation/init";
import { getQueryClient } from "@/src/lib/trpc/client/client";
import { Button } from "@/src/ui/shadcn/components/ui/button";
import { Toaster } from "@/src/utils/clientOnly/triggerToast";

const PasskeySignInSection = () => {
  const t = useTranslations();
  const router = useRouter();
  const { translate } = useErrorTranslation();
  const [isPending, setIsPending] = useState(false);

  const { queryKey } = useMyData();
  const qc = getQueryClient();

  const toast = new Toaster({
    title: translate(etm.generic.construct()),
    trigger: false,
  });

  return (
    <Button
      disabled={isPending}
      type="button"
      variant={"outline"}
      className={"w-full"}
      onClick={async () => {
        setIsPending(true);
        await authClient.signIn.passkey({
          fetchOptions: {
            onError() {
              toast.update({
                description: translate(etm.passkey_invalid.construct()),
                trigger: true,
              });
            },
            async onSuccess() {
              qc.invalidateQueries({
                queryKey,
              });
              router.push(route.app());
            },
          },
        });

        setIsPending(false);
      }}
    >
      <IconLock />
      <span>{t("common.continue_with_passkey")}</span>
    </Button>
  );
};
export default PasskeySignInSection;
