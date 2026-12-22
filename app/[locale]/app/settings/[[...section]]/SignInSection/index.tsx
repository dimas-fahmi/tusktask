"use client";

import { useTranslations } from "next-intl";
import ConnectedAccountsSetting from "@/src/ui/components/settings/blocks/ConnectedAccounts";
import Dropdown_A from "@/src/ui/components/ui/DropdownA";

const SignInSection = () => {
  const t = useTranslations();

  return (
    <Dropdown_A title={t("common.signin_method.plural")}>
      <div className="p-2">
        <ConnectedAccountsSetting hideTitle />
      </div>
    </Dropdown_A>
  );
};
export default SignInSection;
