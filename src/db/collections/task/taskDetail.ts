import type { MutationFunctionContext } from "@tanstack/react-query";
import type { ClientTRPCInstance } from "@/src/lib/trpc/client/client";
import type { GetTaskDetailProcResult } from "@/src/lib/trpc/router/task/getTaskDetail";
import type {
  DeleteTaskVariable,
  OptimisticUpdateState,
  UpdateTaskVariable,
} from "@/src/types";

export type TaskDetail_OU_Update_State = {
  taskDetail_ou_update: OptimisticUpdateState<GetTaskDetailProcResult> | null;
};

export const taskDetailCollections = (trpc: ClientTRPCInstance) => {
  return {
    queryOptions: (taskId: string) =>
      trpc.task.getTaskDetail.queryOptions({ taskId }),
    ou: {
      update: {
        onMutate: async (
          taskId: string | undefined,
          variables: UpdateTaskVariable,
          ctx: MutationFunctionContext,
        ): Promise<TaskDetail_OU_Update_State> => {
          if (!taskId) return { taskDetail_ou_update: null };

          const queryKey = trpc.task.getTaskDetail.queryKey({ taskId });

          await ctx.client.invalidateQueries({
            queryKey,
          });

          const oldData = ctx.client.getQueryData(queryKey);

          if (!oldData) return { taskDetail_ou_update: null };

          ctx.client.setQueryData(queryKey, () => {
            return {
              ...oldData,
              ...variables.data,
            };
          });

          return {
            taskDetail_ou_update: {
              oldData,
              queryKey,
            },
          };
        },

        onError: (
          omr: TaskDetail_OU_Update_State | undefined,
          ctx: MutationFunctionContext,
        ) => {
          if (omr?.taskDetail_ou_update) {
            ctx.client.setQueryData(
              omr.taskDetail_ou_update.queryKey,
              omr.taskDetail_ou_update.oldData,
            );
          }
        },

        onSettled: (
          taskId: string | undefined,
          ctx: MutationFunctionContext,
        ) => {
          ctx.client.invalidateQueries({
            queryKey: trpc.task.getTaskDetail.queryKey({ taskId }),
          });
        },
      },

      delete: {
        onSuccess(variables: DeleteTaskVariable, ctx: MutationFunctionContext) {
          ctx.client.removeQueries({
            queryKey: trpc.task.getTaskDetail.queryKey({
              taskId: variables.taskId,
            }),
          });
        },
      },
    },
  };
};
