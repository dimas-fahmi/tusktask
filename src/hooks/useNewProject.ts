import type { MutationFunctionContext } from "@tanstack/react-query";
import type { MouseEvent } from "react";
import type { z } from "zod";
import { create } from "zustand";
import type { etzs } from "../i18n/errorTranslation/schema";

export type NewProjectVariable = Partial<
  z.infer<ReturnType<typeof etzs.createProjectInput>>
>;

export type NewProjectData = {
  onCancel?: (event: MouseEvent<HTMLButtonElement>) => void;
  onSuccess?: (
    variable: NewProjectVariable,
    context: MutationFunctionContext,
  ) => void;
  onSettled?: (
    variable: NewProjectVariable,
    context: MutationFunctionContext,
  ) => void;
  onError?: (error: unknown, variable: NewProjectVariable) => void;
  onMutate?: (
    variable: NewProjectVariable,
    context: MutationFunctionContext,
  ) => void;
};

export interface NewProjectStore {
  /**
   * Internal use only by the dialog, used to stored open state for the dialog.
   */
  open: boolean;

  /**
   * Internal use only by the dialog. User `openNewProjectDialog` to open the dialog.
   * @param open boolean
   * @returns void
   */
  setOpen: (open: boolean) => void;

  /**
   * Configurations like callbacks for the dialog, set when opening the dialog by `openNewProjectDialog`, will be set to `null` when the dialog close.
   */
  data: NewProjectData | null;

  /**
   * Helper function to open the dialog, use this and not the `setOpen` setter.
   *
   * @param data NewProjectData
   * @returns void
   */
  openNewProjectDialog: (data?: NewProjectData) => void;
}

export const useNewProject = create<NewProjectStore>((set) => ({
  open: false,
  setOpen: (open) => (open ? set({ open }) : set({ open, data: null })),

  data: null,
  openNewProjectDialog: (data) => set({ data, open: true }),
}));
