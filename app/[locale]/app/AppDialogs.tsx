"use client";
import { AnimatePresence } from "motion/react";
import dynamic from "next/dynamic";
import { useTaskUpdateDialog } from "@/src/hooks/useTaskUpdateDialog";
import DialogAnimation from "@/src/ui/components/ui/DialogAnimation";

const TaskUpdateDialog = dynamic(
  () => import("@/src/ui/dialogs/TaskUpdateDialog"),
  {
    ssr: false,
  },
);

const AppDialogs = () => {
  const taskUpdateData = useTaskUpdateDialog((s) => s.data);

  return (
    <AnimatePresence>
      {!!taskUpdateData && (
        <DialogAnimation key={"task-update-dialog"}>
          <TaskUpdateDialog />
        </DialogAnimation>
      )}
    </AnimatePresence>
  );
};

export default AppDialogs;
