"use client";

import { useTranslations } from "next-intl";
import { useGetPasskeys } from "@/src/hooks/useGetPasskeys";
import { RenderBlock } from "..";
import NewPasskeySettingItem from "../items/NewPasskey";
import PasskeySettingItem from "../items/Passkey";

const PasskeySettings = ({ hideTitle = false }: { hideTitle?: boolean }) => {
  const t = useTranslations();

  const { data: _passkeys } = useGetPasskeys();

  const passkeys = _passkeys ?? [];

  return (
    <RenderBlock
      title={hideTitle ? undefined : t("common.passkey")}
      renderedItems={[
        ...passkeys.map((pk) => (
          <PasskeySettingItem key={pk.id} passkey={pk} />
        )),
        <NewPasskeySettingItem key={"new-passkey-setting-item"} />,
      ]}
    />
  );
};

export default PasskeySettings;
