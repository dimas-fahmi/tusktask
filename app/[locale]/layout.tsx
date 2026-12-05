import { NextIntlClientProvider } from "next-intl";
import type React from "react";
import ClientRouteGuard from "@/src/auth/clientRouteGuard";
import ToastURLProvider from "@/src/provider/toastURLProvider";
import UserPreferencesProvider from "@/src/provider/userPreferencesProvider";

import { Toaster } from "@/src/ui/shadcn/components/ui/toast";
import GlobalDialogs from "./GlobalDialogs";

const LocaleLayout = ({
  children,
}: {
  children: Readonly<React.ReactNode>;
}) => {
  return (
    <NextIntlClientProvider>
      <ToastURLProvider>
        <ClientRouteGuard>
          <UserPreferencesProvider>{children}</UserPreferencesProvider>
        </ClientRouteGuard>
      </ToastURLProvider>

      {/* TOASTER */}
      <Toaster />

      {/* DIALOGS */}
      <GlobalDialogs />
    </NextIntlClientProvider>
  );
};
export default LocaleLayout;
