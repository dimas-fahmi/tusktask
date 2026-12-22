"use client";

import { useDebouncedCallback } from "@tanstack/react-pacer";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useTypewriter } from "@/src/hooks/useTypewritter";
import IconRenderer from "@/src/ui/components/IconRenderer";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/ui/shadcn/components/ui/input-group";
import { useSettingsPageCtx } from "./SettingsPageIndex";

const SearchBar = () => {
  const t = useTranslations();
  const [searchVal, setSearchVal] = useState("");

  const { text: placeholder } = useTypewriter({
    strings: [
      t("common.email_address"),
      t("common.account_details"),
      t("common.username"),
      t("common.security"),
      "Avatar",
    ],
  });

  const [searchKey, setSearchKey] = useState("");

  const { setPanels, panelPools } = useSettingsPageCtx();

  const searchDebouncer = useDebouncedCallback(
    (value: string) => {
      setSearchKey(value);
    },
    {
      wait: 300,
    },
  );

  useEffect(() => {
    if (!searchKey || !searchKey.length) {
      setPanels(panelPools);
      return;
    }

    setPanels(
      panelPools.filter(
        (p) =>
          !!(p.keywords as string[]).some(
            (k) => !!k.toLocaleLowerCase().includes(searchKey.toLowerCase()),
          ),
      ),
    );
  }, [searchKey, panelPools, setPanels]);

  return (
    <InputGroup>
      <InputGroupAddon>
        <IconRenderer iconName={"search"} />
      </InputGroupAddon>
      <InputGroupInput
        placeholder={placeholder}
        value={searchVal}
        onChange={(e) => {
          setSearchVal(e.target.value);
          searchDebouncer(e.target.value);
        }}
      />
    </InputGroup>
  );
};
export default SearchBar;
