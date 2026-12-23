"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { useErrorTranslation } from "@/src/hooks/useErrorTranslation";
import { useMyData } from "@/src/hooks/useMyData";
import { etzs } from "@/src/i18n/errorTranslation/schema";
import { ICONS } from "@/src/ui/components/IconRenderer/collections";
import Dropdown_A from "@/src/ui/components/ui/DropdownA";
import MainInput from "@/src/ui/components/ui/MainInput";
import { Button } from "@/src/ui/shadcn/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/src/ui/shadcn/components/ui/tooltip";

const EmailSection = ({ id }: { id: string }) => {
  const t = useTranslations();
  const { translate } = useErrorTranslation();

  const { data: myData } = useMyData();

  const defaultValues = {
    email: myData?.email ?? "",
  };

  const {
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { isValid, isDirty },
  } = useForm({
    resolver: zodResolver(
      z.object({
        email: etzs.email(),
      }),
    ),
    mode: "onChange",
    defaultValues,
  });

  useEffect(() => {
    if (!myData || isDirty) return;

    setValue("email", myData?.email);
  }, [myData, isDirty, setValue]);

  const onSubmit = handleSubmit((data) => {
    console.log(data);
  });

  const handleReset = () => {
    reset(defaultValues);
  };

  return (
    <Dropdown_A id={id} title="Email Address">
      <form className="p-2 space-y-4" onSubmit={onSubmit}>
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState: state }) => (
            <MainInput
              id="email_address"
              icon={ICONS.mail.icon}
              label={t("common.email_address")}
              {...field}
              isInvalid={!!state?.error?.message}
              message={
                state?.error?.message
                  ? translate(state?.error?.message)
                  : undefined
              }
              autoComplete="email_address"
            />
          )}
        />

        {/* Buttons */}
        <div className="flex items-center justify-end gap-2">
          <Button
            disabled={!isDirty}
            variant={"outline"}
            onClick={() => {
              handleReset();
            }}
          >
            {t("common.cancel")}
          </Button>
          <Tooltip>
            <TooltipTrigger
              render={(props) => (
                <span {...props}>
                  <Button disabled={!isValid}>{t("common.save")}</Button>
                </span>
              )}
            />
            <TooltipContent>This feature is not yet implemented</TooltipContent>
          </Tooltip>
        </div>
      </form>
    </Dropdown_A>
  );
};
export default EmailSection;
