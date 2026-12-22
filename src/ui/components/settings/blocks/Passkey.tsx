"use client";

import { useTranslations } from "next-intl";
import { useGetPasskeys } from "@/src/hooks/useGetPasskeys";
import { Setting } from "..";
import NewPasskeySettingItem from "../items/NewPasskey";
import PasskeySettingItem from "../items/Passkey";

const PasskeySettings = ({ hideTitle = false }: { hideTitle?: boolean }) => {
  const t = useTranslations();

  const { data: _passkeys } = useGetPasskeys();

  const passkeys = _passkeys ?? [];

  return (
    <Setting title={!hideTitle ? t("common.passkey") : undefined}>
      {...passkeys.map((pk) => <PasskeySettingItem key={pk.id} passkey={pk} />)}
      <NewPasskeySettingItem key={"new-passkey-setting-item"} />,
    </Setting>
  );
};

export default PasskeySettings;
