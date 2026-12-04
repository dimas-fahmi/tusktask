"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { useShallow } from "zustand/react/shallow";
import AuthHeader from "@/app/[locale]/(auth)/components/AuthHeader";
import { useErrorTranslation } from "@/src/hooks/useErrorTranslation";
import { useHandleQueryError } from "@/src/hooks/useHandleQueryError";
import { useMyData } from "@/src/hooks/useMyData";
import { useRegistrationStep } from "@/src/hooks/useRegistrationStep";
import { etzs } from "@/src/i18n/errorTranslation/schema";
import { useTRPC } from "@/src/lib/trpc/client/client";
import MainInput from "@/src/ui/components/ui/MainInput";
import { Button } from "@/src/ui/shadcn/components/ui/button";
import type { PendingRegistrationStep } from "..";
import { getPhase } from "../renderable";

const CURRENT: PendingRegistrationStep = "project" as const;

const ProjectPhase = () => {
  const t = useTranslations();
  const { translate } = useErrorTranslation();

  const [setCurrent] = useRegistrationStep(useShallow((s) => [s.setCurrent]));
  const { last, next } = getPhase(CURRENT);

  const { data: myData } = useMyData();

  const {
    handleSubmit,
    control,
    formState: { isValid },
  } = useForm({
    resolver: zodResolver(
      z.object({
        name: etzs.string_min_max(1, 255),
      }),
    ),
    mode: "onChange",
    defaultValues: {
      name: myData?.name ? `${myData.name}'s Project` : t("common.my_project"),
    },
  });

  const trpc = useTRPC();

  const { toast } = useHandleQueryError();

  const { mutate: createProject, isPending: isCreatingProject } = useMutation({
    ...trpc.project.create.mutationOptions(),
    onError: (err) => {
      toast("failed-project-creation", err, true);
    },
    onSettled: (_d, _err_, _var, _omr, ctx) => {
      ctx.client.invalidateQueries({
        queryKey: trpc.project.get.queryKey(),
        exact: false,
      });
    },
  });

  return (
    <form
      className="flex flex-col gap-4 flex-1"
      onSubmit={handleSubmit((data) => {
        createProject(
          {
            name: data.name,
          },
          {
            onSuccess: () => {
              if (next) {
                setCurrent(next);
              }
            },
          },
        );
      })}
    >
      <AuthHeader
        title={t(`registrationStep.${CURRENT}.title`)}
        desc={t(`registrationStep.${CURRENT}.desc`)}
      />

      <div>
        <Controller
          control={control}
          name="name"
          render={({ field, fieldState: state }) => (
            <MainInput
              label={t("common.project_name")}
              placeholder={t("common.my_project")}
              {...field}
              isInvalid={!!state?.error?.message}
              message={
                state?.error?.message
                  ? translate(state.error.message)
                  : undefined
              }
            />
          )}
        />
      </div>

      <footer className="flex items-center justify-end gap-1">
        {last && (
          <Button
            disabled={isCreatingProject}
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
            type="submit"
            variant={"default"}
            disabled={!isValid || isCreatingProject}
          >
            {t("common.continue")}
          </Button>
        )}
      </footer>
    </form>
  );
};

export default ProjectPhase;
