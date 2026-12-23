import type { Messages } from "../definition";
import { ErrorTranslation, type MessageInstance } from ".";

export type ErrorTranslationKey = Exclude<keyof Messages["error"], "$schema">;

const serializer = ErrorTranslation.createSerializer<ErrorTranslationKey>();

export const et = ErrorTranslation.init<ErrorTranslationKey>()({
  messages: {
    generic: {
      construct: () =>
        serializer({
          key: "generic",
        }),
    },

    string_invalid: {
      construct: () =>
        serializer({
          key: "string_invalid",
        }),
    },

    string_min: {
      construct: (min: number) =>
        serializer({
          key: "string_min",
          params: [min],
        }),
      interpolation: (params) => ({
        min: params[0],
      }),
    },

    string_max: {
      construct: (max: number) =>
        serializer({ key: "string_max", params: [max] }),
      interpolation: (params) => ({ max: params[0] }),
    },

    file_format_unsupported: {
      construct: (formats: string) =>
        serializer({
          key: "file_format_unsupported",
          params: [formats],
        }),
      interpolation: (params) => ({ formats: params[0] }),
    },

    file_too_large: {
      construct: (max: string) =>
        serializer({
          key: "file_too_large",
          params: [max],
        }),
      interpolation: (params) => ({ max: params[0] }),
    },

    object_invalid: {
      construct: () =>
        serializer({
          key: "object_invalid",
        }),
    },

    session_invalid: {
      construct: () =>
        serializer({
          key: "session_invalid",
        }),
    },

    session_undefined: {
      construct: () =>
        serializer({
          key: "session_undefined",
        }),
    },

    unknown_error: {
      construct: () =>
        serializer({
          key: "unknown_error",
        }),
    },

    invalid_attribution_channel: {
      construct: () => serializer({ key: "invalid_attribution_channel" }),
    },

    username_min_rule: {
      construct: (min: number) =>
        serializer({
          key: "username_min_rule",
          params: [min],
        }),

      interpolation: (params) => ({ min: params[0] }),
    },

    username_max_rule: {
      construct: (max: number) =>
        serializer({
          key: "username_max_rule",
          params: [max],
        }),
      interpolation: (params) => ({ max: params[0] }),
    },

    username_start_rule: {
      construct: () => serializer({ key: "username_start_rule" }),
    },

    username_char_rule: {
      construct: () => serializer({ key: "username_char_rule" }),
    },

    username_end_rule: {
      construct: () => serializer({ key: "username_end_rule" }),
    },

    username_spec_char_rule: {
      construct: () => serializer({ key: "username_spec_char_rule" }),
    },

    invalid_parameter: {
      construct: (key: string) =>
        serializer({ key: "invalid_parameter", params: [key] }),
      interpolation: (params) => ({ key: params[0] }),
    },

    file_unable_to_read: {
      construct: () => serializer({ key: "file_unable_to_read" }),
    },

    file_unable_to_process: {
      construct: (code: number) =>
        serializer({ key: "file_unable_to_process", params: [code] }),
      interpolation: (params) => ({ code: params[0] }),
    },

    no_canvas_context: {
      construct: () => serializer({ key: "no_canvas_context" }),
    },

    missing_parameter: {
      construct: (key: string) =>
        serializer({ key: "missing_parameter", params: [key] }),
      interpolation: (params) => ({ key: params[0] }),
    },

    not_found: {
      construct: () => serializer({ key: "not_found" }),
    },

    unauthorized: {
      construct: () => serializer({ key: "unauthorized" }),
    },

    invalid_date: {
      construct: () => serializer({ key: "invalid_date" }),
    },

    start_time_before_now: {
      construct: () => serializer({ key: "start_time_before_now" }),
    },

    reminder_time_before_now: {
      construct: () => serializer({ key: "reminder_time_before_now" }),
    },

    deadline_time_before_now: {
      construct: () => serializer({ key: "deadline_time_before_now" }),
    },

    start_before_deadline: {
      construct: () => serializer({ key: "start_before_deadline" }),
    },

    reminder_before_start_deadline: {
      construct: () => serializer({ key: "reminder_before_start_deadline" }),
    },

    project_not_found: {
      construct: () => serializer({ key: "project_not_found" }),
    },

    number_invalid: {
      construct: () => serializer({ key: "number_invalid" }),
    },

    number_max: {
      construct: (max: number) =>
        serializer({ key: "number_max", params: [max] }),
      interpolation: (params) => ({ max: params[0] }),
    },

    number_min: {
      construct: (min: number) =>
        serializer({ key: "number_min", params: [min] }),
      interpolation: (params) => ({ min: params[0] }),
    },

    number_min_max: {
      construct: (min: number, max: number) =>
        serializer({ key: "number_min_max", params: [min, max] }),
      interpolation: (params) => ({ min: params[0], max: params[1] }),
    },

    resource_not_found: {
      construct: (resource: string) =>
        serializer({
          key: "resource_not_found",
          params: [resource],
        }),
      interpolation: (params) => ({ resource: params[0] }),
    },

    passkey_invalid: {
      construct: () => serializer({ key: "passkey_invalid" }),
    },

    bad_request: {
      construct: () => serializer({ key: "bad_request" }),
    },
  },
});

export const etm = et.messages;
const etmMap = new Map(
  Object.entries(etm) as [ErrorTranslationKey, MessageInstance][],
);

export const deserializer = ErrorTranslation.createDeserializer(etmMap);
export const protoValidator = ErrorTranslation.createProtoValidator(etmMap);

export const getProto = (config: {
  error?: unknown;
  proto?: string;
}): string => {
  if (protoValidator(config?.proto)) {
    return config.proto;
  }

  if (protoValidator((config?.error as { message?: string })?.message)) {
    return (config.error as { message: string }).message;
  }

  return etm.unknown_error.construct();
};
