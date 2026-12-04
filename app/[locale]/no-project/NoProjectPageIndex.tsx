"use client";

import { IconFolder } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import route from "@/src/app/route";
import { authClient } from "@/src/auth/client";
import { useNewProject } from "@/src/hooks/useNewProject";
import { Button } from "@/src/ui/shadcn/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/ui/shadcn/components/ui/empty";

const NoProjectPageIndex = () => {
  const t = useTranslations();

  const openNPD = useNewProject((s) => s.openNewProjectDialog);

  const router = useRouter();

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant={"icon"}>
          <IconFolder />
        </EmptyMedia>
        <EmptyTitle>{t("page.no_projects.title")}</EmptyTitle>
        <EmptyDescription>{t("page.no_projects.desc")}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center gap-2">
        <Button
          variant={"outline"}
          onClick={() => {
            openNPD({
              onSuccess: () => {
                router.push(route.app());
              },
            });
          }}
        >
          {t("common.new_project")}
        </Button>
        <Button
          variant={"destructive"}
          onClick={() => {
            authClient.signOut({
              fetchOptions: {
                onSuccess: () => {
                  router.push(route.signin());
                },
              },
            });
          }}
        >
          {t("common.sign_out")}
        </Button>
      </EmptyContent>
    </Empty>
  );
};
export default NoProjectPageIndex;
