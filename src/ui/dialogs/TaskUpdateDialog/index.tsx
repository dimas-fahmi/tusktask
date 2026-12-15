"use client";

import { useTranslations } from "next-intl";
import { useShallow } from "zustand/react/shallow";
import { useTaskUpdateDialog } from "@/src/hooks/useTaskUpdateDialog";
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
import { useIsMobile } from "../../shadcn/hooks/use-mobile";

const Body = () => {
  const t = useTranslations();

  const [reset] = useTaskUpdateDialog(useShallow((s) => [s.reset]));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
      }}
      className="space-y-6"
    >
      <div></div>

      <footer className="grid grid-cols-2 gap-1">
        <Button
          type="button"
          onClick={() => {
            reset();
          }}
          variant={"outline"}
        >
          {t("common.cancel")}
        </Button>
        <Button>{t("common.save")}</Button>
      </footer>
    </form>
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

        <Body />
      </DialogContent>
    </Dialog>
  );
};

export default TaskUpdateDialog;
