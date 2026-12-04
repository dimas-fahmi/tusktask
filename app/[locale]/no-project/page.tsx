import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getEnv } from "@/src/app/env";
import NoProjectPageIndex from "./NoProjectPageIndex";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: `${t("page.no_projects.title")} | ${getEnv("NEXT_PUBLIC_APP_NAME")}`,
    description: t("page.no_projects.desc"),
  };
}

const NoProjectPage = () => {
  return (
    <div className="min-h-dvh max-h-dvh w-full flex items-center justify-center">
      <NoProjectPageIndex />
    </div>
  );
};

export default NoProjectPage;
