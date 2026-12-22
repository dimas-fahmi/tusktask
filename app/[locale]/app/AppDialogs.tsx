"use client";
import { AnimatePresence } from "motion/react";
import dynamic from "next/dynamic";
import { useNewProject } from "@/src/hooks/useNewProject";
import { useNewTask } from "@/src/hooks/useNewTask";
import { useTaskDialog } from "@/src/hooks/useTaskDialog";
import { useTaskUpdateDialog } from "@/src/hooks/useTaskUpdateDialog";
import { useTOTP } from "@/src/hooks/useTOTP";
import DialogAnimation from "@/src/ui/components/ui/DialogAnimation";

const TaskUpdateDialog = dynamic(
  () => import("@/src/ui/dialogs/TaskUpdateDialog"),
  {
    ssr: false,
  },
);

const NewProjectDialog = dynamic(
  () => import("@/src/ui/dialogs/NewProjectDialog"),
  {
    ssr: false,
  },
);

const TaskDialog = dynamic(() => import("@/src/ui/dialogs/TaskDialog"), {
  ssr: false,
});

const NewTaskDialog = dynamic(() => import("@/src/ui/dialogs/NewTaskDialog"));

const TOTPDialog = dynamic(() => import("@/src/ui/dialogs/TOTPDialog"));

const AppDialogs = () => {
  const taskUpdateData = useTaskUpdateDialog((s) => s.data);

  const newProjectDialogOpen = useNewProject((s) => s.open);

  const taskDialogOpen = useTaskDialog((s) => s.open);

  //   TODO: Why is it open if its not a boolean?
  const newTaskDialogOpen = useNewTask((s) => !!s.open);

  const totpDialogOpen = useTOTP((s) => !!s.value);

  return (
    <AnimatePresence>
      {!!taskUpdateData && (
        <DialogAnimation key={"task-update-dialog"}>
          <TaskUpdateDialog />
        </DialogAnimation>
      )}

      {newProjectDialogOpen && (
        <DialogAnimation key={"new-project-dialog"}>
          <NewProjectDialog />
        </DialogAnimation>
      )}

      {taskDialogOpen && (
        <DialogAnimation key={"task-dialog"}>
          <TaskDialog />
        </DialogAnimation>
      )}

      {newTaskDialogOpen && (
        <DialogAnimation key={"new-task-dialog"}>
          <NewTaskDialog />
        </DialogAnimation>
      )}

      {totpDialogOpen && (
        <DialogAnimation key={"totp-dialog"}>
          <TOTPDialog />
        </DialogAnimation>
      )}
    </AnimatePresence>
  );
};

export default AppDialogs;
