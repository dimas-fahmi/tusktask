import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cache } from "react";
import { getEnv } from "@/src/app/env";
import IconRenderer from "@/src/ui/components/IconRenderer";
import SettingsPageIndex from "./SettingsPageIndex";

const _getTranslation = cache(async () => await getTranslations());

export async function generateMetadata(): Promise<Metadata> {
  const t = await _getTranslation();

  return {
    title: `${t("page.settings_page.title")} | ${getEnv("NEXT_PUBLIC_APP_NAME")}`,
    description: t("page.settings_page.desc"),
  };
}

const SettingsPage = async ({
  params,
}: {
  params: Promise<{ section?: string[] }>;
}) => {
  const t = await _getTranslation();
  const { section } = await params;

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <h1 className="text-3xl font-semibold flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-1 w-9 h-9 bg-primary flex items-center justify-center text-primary-foreground rounded-md overflow-hidden">
              <IconRenderer iconName={"settings"} />
            </div>
            <span>{t("page.settings_page.title")}</span>
          </div>
        </h1>

        <p className="opacity-70 text-sm font-light">
          {t("page.settings_page.desc")}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-[280px_auto]">
        <SettingsPageIndex section={section} />
      </div>
    </div>
  );
};

export default SettingsPage;
