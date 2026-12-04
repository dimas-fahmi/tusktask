import type { BaseUIEvent as _BaseUIEvent } from "@base-ui/react";
import type { z } from "better-auth";
import type { SyntheticEvent } from "react";
import type { etzs } from "../i18n/errorTranslation/schema";

export type BaseUIEvent<TElement extends HTMLElement = HTMLButtonElement> =
  _BaseUIEvent<SyntheticEvent<TElement, MouseEvent>>;

export type OptimisticUpdateState<TData = unknown> = {
  oldData: TData | undefined;
  queryKey: unknown[];
} | null;

export type NewProjectVariable = Partial<
  z.infer<ReturnType<typeof etzs.createProjectInput>>
>;

export type UpdateTaskVariable = Partial<
  z.infer<ReturnType<typeof etzs.updateTaskInput>>
>;

export type DeleteTaskVariable = Partial<
  z.infer<ReturnType<typeof etzs.deleteTaskInput>>
>;
