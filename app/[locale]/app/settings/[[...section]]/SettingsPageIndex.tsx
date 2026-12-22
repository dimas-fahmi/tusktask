"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Messages } from "@/src/i18n/definition";
import AccessibilitySection from "./AccessibilitySection";
import AccountSection from "./AccountSection";
import EmailSection from "./EmailSection";
import PersonalizationSection from "./PersonalizationSection";
import SearchBar from "./SearchBar";
import SignInSection from "./SignInSection";

export type SettingPanel = {
  keywords: string[];
  render: React.FC;
  t_key: keyof Messages["common"];
};

const PANEL_POOLS = {
  account: {
    t_key: "account_details",
    keywords: [
      "account details",
      "detail akun",
      "name",
      "username",
      "nama",
      "pengguna",
    ],
    render: AccountSection,
  },
  email: {
    t_key: "email_address",
    keywords: ["email address", "alamat surel"],
    render: EmailSection,
  },
  personalization: {
    t_key: "personalization",
    keywords: [
      "personalization",
      "personalisasi",
      "color theme",
      "tema warna",
      "light mode",
      "dark mode",
      "notification",
      "notifikasi",
      "sound effect",
      "effect suara",
      "mode gelap",
      "mode terang",
    ],
    render: PersonalizationSection,
  },
  accessibility: {
    t_key: "accessibility",
    keywords: ["aksesibilitas", "accessibility", "language", "bahasa"],
    render: AccessibilitySection,
  },
  signin: {
    t_key: "signin_method",
    keywords: [
      "masuk",
      "signin",
      "login",
      "google",
      "social",
      "authentication",
      "autentikasi",
    ],
    render: SignInSection,
  },
} as const satisfies Record<string, SettingPanel>;

export type SettingSection = keyof typeof PANEL_POOLS;
export type SettingPanelEntry = [SettingSection, SettingPanel];

const POOLS_ENTRIES = Object.entries(PANEL_POOLS) as SettingPanelEntry[];

export interface SettingsPageCtx {
  panels: SettingPanelEntry[];
  setPanels: (panels: SettingPanelEntry[]) => void;
  panelPools: SettingPanelEntry[];
}

export const SettingsPageCtx = createContext<SettingsPageCtx | null>(null);

export const useSettingsPageCtx = () => {
  const ctx = useContext(SettingsPageCtx);
  if (!ctx) {
    throw new Error(
      "SettingsPageCtx is unreachable, it should only be called inside its provider.",
    );
  }
  return ctx;
};

const SettingsPageIndex = () => {
  const [panels, setPanels] = useState<SettingPanelEntry[]>(POOLS_ENTRIES);

  return (
    <SettingsPageCtx.Provider
      value={{
        panels,
        setPanels,
        panelPools: POOLS_ENTRIES,
      }}
    >
      {/* Nav */}
      <div className="hidden md:block">Nav</div>

      {/* Main */}
      <div className="min-h-[1000px] space-y-6">
        <SearchBar />

        {panels.map(([key, Item]) => (
          <Item.render key={key} />
        ))}
      </div>
    </SettingsPageCtx.Provider>
  );
};
export default SettingsPageIndex;
