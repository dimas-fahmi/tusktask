"use client";

import { IconLock } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import route from "@/src/app/route";
import { authClient } from "@/src/auth/client";
import { useMyData } from "@/src/hooks/useMyData";
import { getQueryClient } from "@/src/lib/trpc/client/client";
import { Button } from "@/src/ui/shadcn/components/ui/button";

const PasskeySignInSection = () => {
  const t = useTranslations();
  const router = useRouter();

  const { queryKey } = useMyData();
  const qc = getQueryClient();

  return (
    <Button
      type="button"
      variant={"outline"}
      className={"w-full"}
      onClick={async () => {
        await authClient.signIn.passkey({
          fetchOptions: {
            onSuccess: async () => {
              qc.invalidateQueries({
                queryKey,
              });
              router.push(route.app());
            },
          },
        });
      }}
    >
      <IconLock />
      <span>{t("common.continue_with_passkey")}</span>
    </Button>
  );
};
export default PasskeySignInSection;
