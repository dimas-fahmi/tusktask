"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import dynamic from "next/dynamic";
import type React from "react";
import { useConfirmationDialog } from "@/src/hooks/useConfirmationDialog";
import { useDatePickerDialog } from "@/src/hooks/useDatePickerDialog";
import { useImageCropper } from "@/src/hooks/useImageCropperDialog";
import { useNewProject } from "@/src/hooks/useNewProject";
import { useNewTask } from "@/src/hooks/useNewTask";
import { useProjectSettings } from "@/src/hooks/useProjectSettings";
import { useQuickSettings } from "@/src/hooks/useQuickSettings";
import { useRank } from "@/src/hooks/useRankDialog";
import { useTaskDialog } from "@/src/hooks/useTaskDialog";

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

const Div = ({ children }: { children: Readonly<React.ReactNode> }) => {
  return (
    <m.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 100, scale: 1 }}
      exit={{
        opacity: 0,
        scale: 0,
      }}
      transition={{
        duration: 0.3,
      }}
    >
      {children}
    </m.div>
  );
};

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
        <Div key={"quick-settings-dialog"}>
          <QuickSettingsDialog />
        </Div>
      )}

      {imageCropperDialogOpen && (
        <Div key={"image-cropper-dialog"}>
          <ImageCropperDialog />
        </Div>
      )}

      {rankDialogOpen && (
        <Div key={"rank-dialog"}>
          <RankDialog />
        </Div>
      )}

      {newProjectDialogOpen && (
        <Div key={"new-project-dialog"}>
          <NewProjectDialog />
        </Div>
      )}

      {confirmationDialogOpen && (
        <Div key={"confirmation-dialog"}>
          <ConfirmationDialog />
        </Div>
      )}

      {projectSettingsDialogOpen && (
        <Div key={"project-settings-dialog"}>
          <ProjectSettingsDialog />
        </Div>
      )}

      {newTaskDialogOpen && (
        <Div key={"new-task-dialog"}>
          <NewTaskDialog />
        </Div>
      )}

      {taskDialogOpen && (
        <Div key={"task-dialog"}>
          <TaskDialog />
        </Div>
      )}

      {datePickerDialogOpen && (
        <Div key={"date-picker-dialog"}>
          <DatePickerDialog />
        </Div>
      )}
    </AnimatePresence>
  );
};
export default GlobalDialogs;
