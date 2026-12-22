"use client";

import { useTranslations } from "next-intl";
import ConnectedAccountsSetting from "@/src/ui/components/settings/blocks/ConnectedAccounts";
import PasskeySettings from "@/src/ui/components/settings/blocks/Passkey";
import TOTPSetting from "@/src/ui/components/settings/blocks/TOTP";
import Dropdown_A from "@/src/ui/components/ui/DropdownA";

const SignInSection = ({ id }: { id: string }) => {
  const t = useTranslations();

  return (
    <Dropdown_A id={id} title={t("common.signin_method.plural")}>
      <div className="p-2 space-y-4">
        <ConnectedAccountsSetting hideTitle />
        <PasskeySettings />
        <TOTPSetting />
      </div>
    </Dropdown_A>
  );
};
export default SignInSection;
