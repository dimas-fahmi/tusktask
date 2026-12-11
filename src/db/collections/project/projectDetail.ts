import type { MutationFunctionContext } from "@tanstack/react-query";
import type { ClientTRPCInstance } from "@/src/lib/trpc/client/client";
import type { getProjectDetailProcResult } from "@/src/lib/trpc/router/project/getProjectDetail";
import type { DeleteTaskVariable, OptimisticUpdateState } from "@/src/types";
import type { TaskSelectType } from "../../schema/t-task";
import type { TaskCategoryWithTasks } from "../../schema/t-taskCategory";

export type ProjectDetail_OU_Tasks_Delete = {
  projectDetail_ou_tasks_delete: OptimisticUpdateState<getProjectDetailProcResult> | null;
};

export function projectDetailCollections(trpc: ClientTRPCInstance) {
  return {
    queryOptions: (id: string) =>
      trpc.project.getProjectDetail.queryOptions({ id }),

    ou: {
      tasks: {
        delete: {
          async onMutate(
            task: TaskSelectType | undefined,
            variables: DeleteTaskVariable,
            ctx: MutationFunctionContext,
          ): Promise<ProjectDetail_OU_Tasks_Delete> {
            if (!task) return { projectDetail_ou_tasks_delete: null };

            const projectId = task.projectId;
            const queryKey = trpc.project.getProjectDetail.queryKey({
              id: projectId,
            });

            await ctx.client.cancelQueries({
              queryKey,
            });

            const oldData = ctx.client.getQueryData(queryKey);

            if (!oldData) return { projectDetail_ou_tasks_delete: null };

            const updateTaskCategories = () => {
              const taskCategories = oldData?.taskCategories || [];

              if (task.taskCategoryId) {
                const taskCategory: TaskCategoryWithTasks | undefined =
                  taskCategories.find((cat) => cat.id === task.taskCategoryId);

                if (taskCategory) {
                  const newTaskCategory: TaskCategoryWithTasks = {
                    ...taskCategory,
                    tasks: taskCategory.tasks.filter(
                      (_task) => _task.id !== variables.taskId,
                    ),
                  };

                  return [
                    ...taskCategories.filter(
                      (cat) => cat.id !== task.taskCategoryId,
                    ),
                    newTaskCategory,
                  ];
                }
              }

              return taskCategories;
            };

            ctx.client.setQueryData(queryKey, () => {
              return {
                ...oldData,
                uncategorizedTasks: oldData.uncategorizedTasks.filter(
                  (_task) => _task.id !== variables.taskId,
                ),
                taskCategories: updateTaskCategories(),
              };
            });

            return {
              projectDetail_ou_tasks_delete: {
                oldData,
                queryKey,
              },
            };
          },

          onError(
            omr: ProjectDetail_OU_Tasks_Delete | undefined,
            ctx: MutationFunctionContext,
          ) {
            if (omr?.projectDetail_ou_tasks_delete) {
              ctx.client.setQueryData(
                omr.projectDetail_ou_tasks_delete.queryKey,
                omr.projectDetail_ou_tasks_delete.oldData,
              );
            }
          },

          onSettled(
            task: TaskSelectType | undefined,
            ctx: MutationFunctionContext,
          ) {
            if (task?.projectId) {
              ctx.client.invalidateQueries({
                queryKey: trpc.project.getProjectDetail.queryKey({
                  id: task.projectId,
                }),
              });
            }
          },
        },
        update: {
          onSettled: (id: string | undefined, ctx: MutationFunctionContext) => {
            if (id) {
              ctx.client.invalidateQueries({
                queryKey: trpc.project.getProjectDetail.queryKey({
                  id,
                }),
              });
            }
          },
        },
      },
    },
  };
}
