"use client";

import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import type React from "react";
import { useEffect } from "react";
import route from "../app/route";
import { isGuestOnlyRoute, isProtectedRoute } from "../app/route/constraint";
import { useMyData } from "../hooks/useMyData";
import { stripLocaleFromPathname } from "../i18n";
import { useTRPC } from "../lib/trpc/client/client";
import { Toaster } from "../utils/clientOnly/triggerToast";

const clientRouteGuard = ({
  children,
}: {
  children: Readonly<React.ReactNode>;
}) => {
  const t = useTranslations();

  const { data: myData, isFetching, isPending } = useMyData();

  const trpc = useTRPC();

  const {
    data: myProjects,
    isPending: isPendingProject,
    isFetching: isFetchingProject,
  } = useQuery({
    ...trpc.project.get.queryOptions({}),
    enabled: !!myData?.id,
  });

  const sp = useSearchParams();

  const router = useRouter();
  const pathname = stripLocaleFromPathname(usePathname());

  useEffect(() => {
    if (isFetching || isPending || isFetchingProject || isPendingProject)
      return;

    if (
      myData &&
      myData.registrationStep !== "completed" &&
      pathname !== route.onboarding()
    ) {
      const toast = new Toaster({
        id: "registration-first",
        title: t("alert.finish_registration_first.title"),
        description: t("alert.finish_registration_first.desc"),
        type: "warning",
      });

      const isFirst = !!Cookies.get("registration-first");

      if (!isFirst) {
        Cookies.set("registration-first", "1");
      } else {
        if (!sp.get("just_signin")) {
          toast.trigger();
        }
      }

      return router.push(route.onboarding());
    }

    if (
      myData &&
      myData.registrationStep === "completed" &&
      Array.isArray(myProjects) &&
      !myProjects.length &&
      pathname !== route.noProject() &&
      pathname !== route.signin()
    ) {
      return router.push(route.noProject());
    }

    if (isProtectedRoute(pathname) && !myData) {
      return router.push(route.signin());
    }

    if (isGuestOnlyRoute(pathname) && myData) {
      return router.push(route.app());
    }
  }, [
    myData,
    isFetching,
    router,
    pathname,
    t,
    isPending,
    sp,
    myProjects,
    isFetchingProject,
    isPendingProject,
  ]);

  return children;
};
export default clientRouteGuard;
