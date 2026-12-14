"use client";

import { useShallow } from "zustand/react/shallow";
import { useTaskUpdateDialog } from "@/src/hooks/useTaskUpdateDialog";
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

const TaskUpdateDialog = () => {
  const isMobile = useIsMobile();

  const title = "Update Task";
  const desc = "Update Task";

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
      </DrawerContent>
    </Drawer>
  ) : (
    <Dialog {...{ open, onOpenChange }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{desc}</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};

export default TaskUpdateDialog;
