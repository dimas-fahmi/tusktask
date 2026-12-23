"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useMyData } from "@/src/hooks/useMyData";
import { etzs } from "@/src/i18n/errorTranslation/schema";
import AvatarPicker from "@/src/ui/components/Prefab/AvatarPicker";
import Dropdown_A from "@/src/ui/components/ui/DropdownA";
import MainInput from "@/src/ui/components/ui/MainInput";
import { Button } from "@/src/ui/shadcn/components/ui/button";

const AccountSection = ({ id }: { id: string }) => {
  const _t = useTranslations();

  const { data: myData, isFetched: _isMyDataFetched } = useMyData();

  const defaultValues = {
    name: myData?.name ?? "",
    username: myData?.username ?? "",
  };

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { isValid, isDirty },
  } = useForm({
    resolver: zodResolver(
      etzs.updateMyDataInput().pick({ name: true, username: true }),
    ),
    mode: "onChange",
    defaultValues,
  });

  useEffect(() => {
    if (!myData || isDirty) return;

    setValue("name", myData?.name);
    setValue("username", myData?.username);
  }, [myData, isDirty, setValue]);

  const onSubmit = handleSubmit((_data) => {});

  const handleReset = () => {
    reset(defaultValues);
  };

  return (
    <Dropdown_A id={id} title="Account Details">
      <div className="p-4 py-6 space-y-6">
        {/* Basic Information & Avatar */}
        <div className="flex flex-col md:flex-row gap-4 md:gap-8">
          {/* Avatar Section */}
          <div className="w-52 h-52 mx-auto md:mx-0">
            <AvatarPicker
              offsets={{
                x: "12%",
              }}
            />
          </div>

          {/* Form */}
          <form
            onSubmit={onSubmit}
            className="text-center md:text-start flex flex-col gap-4 flex-1"
          >
            <div>
              <h1 className="font-semibold">Name & Username</h1>
            </div>

            {/* Name */}
            <div className="grid grid-cols-1 gap-2">
              <Controller
                control={control}
                name="name"
                render={({ field, fieldState: state }) => (
                  <MainInput
                    id="name"
                    label="Name"
                    {...field}
                    isInvalid={!!state?.error?.message}
                    message={state?.error?.message ?? undefined}
                    autoComplete="off"
                  />
                )}
              />
            </div>

            {/* Username */}
            <div className="grid grid-cols-1 gap-2">
              <Controller
                control={control}
                name="username"
                render={({ field, fieldState: state }) => (
                  <MainInput
                    id="name"
                    label="Username"
                    {...field}
                    isInvalid={!!state?.error?.message}
                    message={state?.error?.message ?? undefined}
                    autoComplete="off"
                    autoCorrect="off"
                  />
                )}
              />
            </div>

            {/* Buttons */}
            <div className="flex items-center justify-end gap-2">
              <Button
                disabled={!isDirty}
                variant={"outline"}
                onClick={() => {
                  handleReset();
                }}
              >
                Cancel
              </Button>
              <Button disabled={!isDirty || !isValid}>Save</Button>
            </div>
          </form>
        </div>
      </div>
    </Dropdown_A>
  );
};

export default AccountSection;
