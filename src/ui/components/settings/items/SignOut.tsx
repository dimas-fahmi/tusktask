"use client";

import { IconLogout } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useAuth } from "@/src/hooks/useAuth";
import { useQuickSettings } from "@/src/hooks/useQuickSettings";
import {
  SettingChevronRight,
  SettingItemAction,
  SettingItemButton,
  SettingItemInfo,
} from "..";

const SignOutSettingItem = () => {
  const t = useTranslations();

  const setOpenQSD = useQuickSettings((s) => s.setOpen);

  const { signOut } = useAuth();

  return (
    <SettingItemButton
      variant={"destructive"}
      onClick={() => {
        signOut({
          requestCallbacks: {
            onSuccess: () => {
              setOpenQSD(false);
            },
          },
        });
      }}
    >
      <SettingItemInfo icon={IconLogout} name={t("common.sign_out")} />
      <SettingItemAction>
        <SettingChevronRight />
      </SettingItemAction>
    </SettingItemButton>
  );
};
export default SignOutSettingItem;
