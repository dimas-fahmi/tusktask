import { create } from "zustand";
import type { TaskSelectType } from "../db/schema/t-task";

export type TaskUpdateDialogData = {
  taskData: TaskSelectType;
};

export interface TaskUpdateDialog {
  data: TaskUpdateDialogData | null;
  open: (data: TaskUpdateDialogData) => void;
  reset: () => void;
}

export const useTaskUpdateDialog = create<TaskUpdateDialog>((set) => ({
  data: null,
  open: (data) => set({ data }),
  reset: () => set({ data: null }),
}));
