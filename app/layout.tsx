"use client";

import "@/src/utils/clientOnly/triggerSound";

import { TRPCReactProvider } from "@/src/lib/trpc/client/client";
import { fontBody, fontHeading } from "@/src/ui/fonts";
import { TooltipProvider } from "@/src/ui/shadcn/components/ui/tooltip";
import { cn } from "@/src/ui/shadcn/lib/utils";
import "@/src/ui/styles/globals.tailwind.css";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { domLayout, LazyMotion } from "motion/react";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        "font-body",
        fontHeading.variable,
        fontBody.variable,
      )}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col custom-scrollbar"
      >
        <LazyMotion features={domLayout} strict>
          <TRPCReactProvider>
            <TooltipProvider delay={500}>{children}</TooltipProvider>
            <ReactQueryDevtools />
          </TRPCReactProvider>
        </LazyMotion>
      </body>
    </html>
  );
}
