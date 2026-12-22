"use client";

import { useTranslations } from "next-intl";
import { useShallow } from "zustand/react/shallow";
import AuthHeader from "@/app/[locale]/(auth)/components/AuthHeader";
import { useRegistrationStep } from "@/src/hooks/useRegistrationStep";
import AvatarPicker from "@/src/ui/components/Prefab/AvatarPicker";
import { Button } from "@/src/ui/shadcn/components/ui/button";
import type { PendingRegistrationStep } from "..";
import { getPhase } from "../renderable";

const CURRENT: PendingRegistrationStep = "avatar" as const;

const AvatarPhase = () => {
  const t = useTranslations();

  const [setCurrent] = useRegistrationStep(useShallow((s) => [s.setCurrent]));
  const { last, next } = getPhase(CURRENT);

  return (
    <div className="flex flex-col gap-4 flex-1">
      <AuthHeader
        title={t(`registrationStep.${CURRENT}.title`)}
        desc={t(`registrationStep.${CURRENT}.desc`)}
      />

      <div className="flex-1">
        {/* Avatar Picker */}
        <div className="min-w-72 max-w-72 mx-auto">
          <AvatarPicker
            offsets={{
              x: "0%",
              y: "-35%",
            }}
          />
        </div>
      </div>

      <footer className="flex items-center justify-end gap-1">
        {last && (
          <Button
            variant={"outline"}
            onClick={() => {
              setCurrent(last);
            }}
          >
            {t("common.back")}
          </Button>
        )}

        {next && (
          <Button
            variant={"default"}
            onClick={() => {
              setCurrent(next);
            }}
          >
            {t("common.continue")}
          </Button>
        )}
      </footer>
    </div>
  );
};
export default AvatarPhase;
