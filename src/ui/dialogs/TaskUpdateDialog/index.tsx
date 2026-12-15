"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { useShallow } from "zustand/react/shallow";
import { useTaskActions } from "@/src/hooks/useTaskActions";
import { useTaskUpdateDialog } from "@/src/hooks/useTaskUpdateDialog";
import { etzs } from "@/src/i18n/errorTranslation/schema";
import Popover_DeadlineAt from "../../components/Prefab/TaskActions/Popover_DeadlineAt";
import Popover_StartAt from "../../components/Prefab/TaskActions/Popover_StartAt";
import Dropdown_A from "../../components/ui/DropdownA";
import { Button } from "../../shadcn/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../shadcn/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "../../shadcn/components/ui/drawer";
import { Input } from "../../shadcn/components/ui/input";
import { Label } from "../../shadcn/components/ui/label";
import { Separator } from "../../shadcn/components/ui/separator";
import { Textarea } from "../../shadcn/components/ui/textarea";
import { useIsMobile } from "../../shadcn/hooks/use-mobile";

const Body = () => {
  const t = useTranslations();

  const [reset, data] = useTaskUpdateDialog(
    useShallow((s) => [s.reset, s.data]),
  );

  const form = useForm({
    mode: "onChange",
    resolver: zodResolver(
      etzs
        .updateTaskInputData()
        .pick({ description: true })
        .extend({
          name: etzs.string_min_max(1, 255),
        }),
    ),
    defaultValues: {
      name: data?.taskData?.name ?? "untitled",
      description: data?.taskData?.description ?? "",
    },
  });

  const name = form.watch("name");
  const desc = form.watch("description");

  const isSame =
    data?.taskData?.name === name && data?.taskData?.description === desc;

  const { update: updateTask } = useTaskActions({
    task: data?.taskData,
  });

  return data?.taskData ? (
    <form
      onSubmit={form.handleSubmit((input) => {
        if (!form.formState.isValid || isSame) return;
        updateTask().mutate(
          {
            taskId: data.taskData.id,
            data: {
              ...input,
            },
          },
          {
            onSuccess: () => {
              reset();
            },
          },
        );
      })}
      className="space-y-6"
    >
      <div className="space-y-6">
        <div className="space-y-2 px-2">
          <Label>{t("common.task_name")}</Label>
          <Controller
            control={form.control}
            name="name"
            render={({ field }) => <Input {...field} autoComplete="off" />}
          />
        </div>

        <div className="space-y-2 px-2">
          <Label>{t("common.description")}</Label>
          <Controller
            control={form.control}
            name="description"
            render={({ field }) => (
              <Textarea className="max-h-48 no-scrollbar p-4" {...field} />
            )}
          />
        </div>
        <Separator />

        {/* Start Time */}
        <Dropdown_A title={t("common.start_time")} defaultOpen={false}>
          <Popover_StartAt taskDetail={data.taskData} />
        </Dropdown_A>

        {/* Deadline Time */}
        <Dropdown_A title={t("common.deadline_time")} defaultOpen={false}>
          <Popover_DeadlineAt taskDetail={data.taskData} />
        </Dropdown_A>
      </div>

      <footer className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          onClick={() => {
            reset();
          }}
          variant={"outline"}
        >
          {t("common.cancel")}
        </Button>
        <Button disabled={!form.formState.isValid || isSame}>
          {t("common.save")}
        </Button>
      </footer>
    </form>
  ) : (
    // TODO: Proper Skeleton Here
    <div>Loading...</div>
  );
};

const TaskUpdateDialog = () => {
  const t = useTranslations();

  const isMobile = useIsMobile();

  const title = t("component.UpdateTaskDialog.title");
  const desc = t("component.UpdateTaskDialog.desc");

  const [data, reset] = useTaskUpdateDialog(
    useShallow((s) => [s.data, s.reset]),
  );

  const open = !!data;

  const onOpenChange = (open: boolean) => {
    if (!open) {
      reset();
    }
  };

  return isMobile ? (
    <Drawer {...{ open, onOpenChange }}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{desc}</DrawerDescription>
        </DrawerHeader>

        <Body />
      </DrawerContent>
    </Drawer>
  ) : (
    <Dialog {...{ open, onOpenChange }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{desc}</DialogDescription>
        </DialogHeader>

        <div className="max-h-[65dvh] overflow-x-hidden overflow-y-scroll no-scrollbar">
          <Body />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TaskUpdateDialog;
