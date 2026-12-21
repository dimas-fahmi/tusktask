import { z } from "zod";
import { VIEW_LAYOUTS_KEYS } from "@/src/app/data/viewLayout";
import { ICON_NAMES } from "@/src/ui/components/IconRenderer/collections";
import { etm } from "./init";
import { COLOR_THEME_IDS } from "@/src/app/colorTheme";
import { REGISTRATION_STEPS } from "@/src/app/registrationPhase";
import { ATTRIBUTION_CHANNELS_KEYS } from "@/src/app/attribution";

export const etzs = {
  string() {
    return z.string(etm.string_invalid.construct());
  },
  string_min(min: number) {
    return this.string().trim().min(min, etm.string_min.construct(min));
  },
  string_max(max: number) {
    return this.string().trim().max(max, etm.string_max.construct(max));
  },
  string_min_max(min: number, max: number) {
    return this.string()
      .trim()
      .min(min, etm.string_min.construct(min))
      .max(max, etm.string_max.construct(max));
  },

  number() {
    return z.number(etm.number_invalid.construct());
  },

  number_min(min: number) {
    return this.number().min(min, etm.number_min.construct(min));
  },

  number_max(max: number) {
    return this.number().max(max, etm.number_max.construct(max));
  },

  number_min_max(min: number, max: number) {
    return this.number_min(min).max(max, etm.number_max.construct(max));
  },

  date(customMessage?: string) {
    return z.date(customMessage ?? etm.invalid_date.construct());
  },

  taskName() {
    return this.string_max(48);
  },

  projectName() {
    return this.string_min_max(1, 48);
  },

  description() {
    return this.string_max(255);
  },

  username(min = 3, max = 24) {
    return (
      this.string()
        // 1. Trim whitespace
        .trim()

        // 2. Must start with a lowercase letter
        .regex(/^[a-z]/, etm.username_start_rule.construct())

        // 3. Minimum 3 characters
        .min(min, etm.username_min_rule.construct(min))

        // 4. Maximum 24 characters
        .max(max, etm.username_max_rule.construct(max))

        // 5. Allowed characters: letters, numbers, underscore, hyphen, and dot
        .regex(/^[a-zA-Z0-9_.-]+$/, etm.username_char_rule.construct())

        // 6. Must end with a letter or number (not a special character)
        .regex(/[a-zA-Z0-9]$/, etm.username_end_rule.construct())

        // 7. At most one special character in total
        .refine((val) => {
          const specialCharCount = (val.match(/[_.-]/g) || []).length;
          return specialCharCount <= 1;
        }, etm.username_spec_char_rule.construct())
    );
  },

  email() {
    return z.email(etm.invalid_parameter.construct("email"));
  },

  uuidv7(customMessage?: string, parameter?: string) {
    return z.uuidv7(
      customMessage ?? etm.invalid_parameter.construct(parameter ?? "uuidv7"),
    );
  },

  createProjectInput() {
    return z
      .object({
        name: this.projectName().optional(),
        description: this.description().optional().nullable(),
        iconId: z
          .enum(ICON_NAMES, etm.invalid_parameter.construct("iconId"))
          .optional()
          .default("folder"),
        viewLayout: z
          .enum(
            VIEW_LAYOUTS_KEYS,
            etm.invalid_parameter.construct("viewLayout"),
          )
          .default("list"),
      })
      .strict();
  },

  updateProjectInput() {
    return z
      .object({
        id: z.uuidv7(etm.invalid_parameter.construct("id")),
        name: this.projectName().optional(),
        description: this.description().optional().nullable(),
        iconId: z
          .enum(ICON_NAMES, etm.invalid_parameter.construct("iconId"))
          .optional(),
        viewLayout: z
          .enum(
            VIEW_LAYOUTS_KEYS,
            etm.invalid_parameter.construct("viewLayout"),
          )
          .optional(),
      })
      .strict();
  },

  reminderAt() {
    return this.date().refine((data) => {
      if (!data) return true;
      return Date.now() < data.getTime();
    }, etm.reminder_time_before_now.construct());
  },

  startAt() {
    return this.date().refine((data) => {
      if (!data) return true;
      return Date.now() < data.getTime();
    }, etm.start_time_before_now.construct());
  },

  deadlineAt() {
    return this.date().refine((data) => {
      if (!data) return true;
      return Date.now() < data.getTime();
    }, etm.deadline_time_before_now.construct());
  },

  createTaskInput() {
    return z
      .object({
        name: this.taskName().optional(),
        description: this.description().optional().nullable(),

        parentId: this.uuidv7(undefined, "parentId").optional().nullable(),
        projectId: z.uuidv7(etm.invalid_parameter.construct("projectId")),
        taskCategoryId: z
          .uuidv7(etm.invalid_parameter.construct("taskCategoryId"))
          .optional()
          .nullable(),

        projectOrderKey: this.string().optional().nullable(),
        taskCategoryOrderKey: this.string().optional().nullable(),

        reminderAt: this.reminderAt().optional().nullable(),
        startAt: this.startAt().optional().nullable(),
        deadlineAt: this.deadlineAt().optional().nullable(),
      })
      .refine(
        (check) => {
          if (!check.reminderAt || !check.startAt) return true;
          return check.reminderAt.getTime() < check.startAt.getTime();
        },
        {
          error: etm.reminder_before_start_deadline.construct(),
          path: ["reminderAt"],
        },
      )
      .refine(
        (check) => {
          if (!check.reminderAt || !check.deadlineAt) return true;
          return check.reminderAt.getTime() < check.deadlineAt.getTime();
        },
        {
          error: etm.reminder_before_start_deadline.construct(),
          path: ["reminderAt"],
        },
      )
      .refine(
        (check) => {
          if (!check.deadlineAt || !check.startAt) return true;
          return check.startAt.getTime() < check.deadlineAt.getTime();
        },
        {
          error: etm.start_before_deadline.construct(),
          path: ["startAt"],
        },
      );
  },

  getTasksInput() {
    return z.object({
      name: this.taskName().optional(),
      projectId: this.uuidv7(undefined, "projectId").optional(),
      parentId: this.uuidv7(undefined, "parentId").optional().nullable(),
      taskCategoryId: this.uuidv7(undefined, "taskCategoryId")
        .optional()
        .nullable(),
      isArchived: z.boolean().optional(),
      deadlineLt: this.date().optional(),
      deadlineGt: this.date().optional(),
      startLt: this.date().optional(),
      startGt: this.date().optional(),
    });
  },

  updateMyDataInput() {
    return z.object(
      {
        name: etzs.string_min_max(1, 255).optional(),
        username: etzs.username().optional(),
        colorThemeId: z
          .enum(
            COLOR_THEME_IDS,
            etm.invalid_parameter.construct("colorThemeId"),
          )
          .optional(),
        registrationStep: z
          .enum(
            REGISTRATION_STEPS,
            etm.invalid_parameter.construct("registrationStep"),
          )
          .optional(),
        attribution: z
          .enum(
            ATTRIBUTION_CHANNELS_KEYS,
            etm.invalid_parameter.construct("attribution"),
          )
          .optional(),
        soundNotification: z.boolean().optional(),
        soundEffect: z.boolean().optional(),
      },
      etm.object_invalid.construct(),
    );
  },

  deleteTaskInput() {
    return z.object({
      taskId: this.uuidv7(undefined, "taskId"),
    });
  },

  updateTaskInputData() {
    return z.object({
      name: this.taskName().optional(),
      description: this.description().optional(),
      completedAt: this.date().optional().nullable(),
      startAt: this.date().optional().nullable(),
      deadlineAt: this.date().optional().nullable(),
      priority: this.number_min_max(0, 100).optional(),
      projectOrderKey: this.string_max(568).optional().nullable(),
      taskCategoryOrderKey: this.string_max(568).optional().nullable(),
      archivedAt: this.date().optional().nullable(),
    });
  },

  updateTaskInput() {
    return z.object({
      taskId: this.uuidv7(undefined, "taskId"),
      data: this.updateTaskInputData(),
    });
  },
} as const;
