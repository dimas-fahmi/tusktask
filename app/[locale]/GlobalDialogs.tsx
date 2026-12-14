"use client";

import { AnimatePresence } from "motion/react";
import dynamic from "next/dynamic";
import { useConfirmationDialog } from "@/src/hooks/useConfirmationDialog";
import { useDatePickerDialog } from "@/src/hooks/useDatePickerDialog";
import { useImageCropper } from "@/src/hooks/useImageCropperDialog";
import { useNewProject } from "@/src/hooks/useNewProject";
import { useNewTask } from "@/src/hooks/useNewTask";
import { useProjectSettings } from "@/src/hooks/useProjectSettings";
import { useQuickSettings } from "@/src/hooks/useQuickSettings";
import { useRank } from "@/src/hooks/useRankDialog";
import { useTaskDialog } from "@/src/hooks/useTaskDialog";
import DialogAnimation from "@/src/ui/components/ui/DialogAnimation";

const ConfirmationDialog = dynamic(
  () => import("@/src/ui/dialogs/ConfirmationDialog"),
  {
    ssr: false,
  },
);
const DatePickerDialog = dynamic(
  () => import("@/src/ui/dialogs/DatePickerDialog"),
  {
    ssr: false,
  },
);
const ImageCropperDialog = dynamic(
  () => import("@/src/ui/dialogs/ImageCropperDialog"),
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
const NewTaskDialog = dynamic(() => import("@/src/ui/dialogs/NewTaskDialog"));
const ProjectSettingsDialog = dynamic(
  () => import("@/src/ui/dialogs/ProjectSettingsDialog"),
  {
    ssr: false,
  },
);
const QuickSettingsDialog = dynamic(
  () => import("@/src/ui/dialogs/QuickSettingsDialog"),
  {
    ssr: false,
  },
);
const RankDialog = dynamic(() => import("@/src/ui/dialogs/RankDialog"), {
  ssr: false,
});
const TaskDialog = dynamic(() => import("@/src/ui/dialogs/TaskDialog"), {
  ssr: false,
});

const GlobalDialogs = () => {
  const quickSettingsDialogOpen = useQuickSettings((s) => s.open);
  const imageCropperDialogOpen = useImageCropper((s) => !!s.data);
  const rankDialogOpen = useRank((s) => s.open);
  const newProjectDialogOpen = useNewProject((s) => s.open);
  const confirmationDialogOpen = useConfirmationDialog((s) => !!s.data);
  const projectSettingsDialogOpen = useProjectSettings((s) => s.open);

  //   TODO: Why is it open if its not a boolean?
  const newTaskDialogOpen = useNewTask((s) => !!s.open);

  const taskDialogOpen = useTaskDialog((s) => s.open);
  const datePickerDialogOpen = useDatePickerDialog((s) => !!s.data);

  return (
    <AnimatePresence>
      {quickSettingsDialogOpen && (
        <DialogAnimation key={"quick-settings-dialog"}>
          <QuickSettingsDialog />
        </DialogAnimation>
      )}

      {imageCropperDialogOpen && (
        <DialogAnimation key={"image-cropper-dialog"}>
          <ImageCropperDialog />
        </DialogAnimation>
      )}

      {rankDialogOpen && (
        <DialogAnimation key={"rank-dialog"}>
          <RankDialog />
        </DialogAnimation>
      )}

      {newProjectDialogOpen && (
        <DialogAnimation key={"new-project-dialog"}>
          <NewProjectDialog />
        </DialogAnimation>
      )}

      {confirmationDialogOpen && (
        <DialogAnimation key={"confirmation-dialog"}>
          <ConfirmationDialog />
        </DialogAnimation>
      )}

      {projectSettingsDialogOpen && (
        <DialogAnimation key={"project-settings-dialog"}>
          <ProjectSettingsDialog />
        </DialogAnimation>
      )}

      {newTaskDialogOpen && (
        <DialogAnimation key={"new-task-dialog"}>
          <NewTaskDialog />
        </DialogAnimation>
      )}

      {taskDialogOpen && (
        <DialogAnimation key={"task-dialog"}>
          <TaskDialog />
        </DialogAnimation>
      )}

      {datePickerDialogOpen && (
        <DialogAnimation key={"date-picker-dialog"}>
          <DatePickerDialog />
        </DialogAnimation>
      )}
    </AnimatePresence>
  );
};
export default GlobalDialogs;
