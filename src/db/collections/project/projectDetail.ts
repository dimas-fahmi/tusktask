import type { MutationFunctionContext } from "@tanstack/react-query";
import { z } from "zod";
import type { ClientTRPCInstance } from "@/src/lib/trpc/client/client";
import type { getProjectDetailProcResult } from "@/src/lib/trpc/router/project/getProjectDetail";
import type {
  DeleteTaskVariable,
  OptimisticUpdateState,
  UpdateTaskVariable,
} from "@/src/types";
import type { CompleteProjectType } from "../../schema/t-project";
import type { TaskSelectType } from "../../schema/t-task";
import type { TaskCategoryWithTasks } from "../../schema/t-taskCategory";

export type ProjectDetail_OU = {
  projectDetail_ou: OptimisticUpdateState<getProjectDetailProcResult> | null;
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
          ): Promise<ProjectDetail_OU> {
            if (!task) return { projectDetail_ou: null };

            const projectId = task.projectId;
            const queryKey = trpc.project.getProjectDetail.queryKey({
              id: projectId,
            });

            await ctx.client.cancelQueries({
              queryKey,
            });

            const oldData = ctx.client.getQueryData(queryKey);

            if (!oldData) return { projectDetail_ou: null };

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
              projectDetail_ou: {
                oldData,
                queryKey,
              },
            };
          },

          onError(
            omr: ProjectDetail_OU | undefined,
            ctx: MutationFunctionContext,
          ) {
            if (omr?.projectDetail_ou) {
              ctx.client.setQueryData(
                omr.projectDetail_ou.queryKey,
                omr.projectDetail_ou.oldData,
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
          async onMutate(
            projectId: string | undefined,
            data: UpdateTaskVariable,
            ctx: MutationFunctionContext,
          ): Promise<ProjectDetail_OU> {
            if (!projectId) {
              return {
                projectDetail_ou: null,
              };
            }

            const queryKey = trpc.project.getProjectDetail.queryKey({
              id: projectId,
            });

            await ctx.client.cancelQueries({ queryKey });

            const oldData = ctx.client.getQueryData(queryKey);

            if (oldData) {
              // Find target
              const tasksPool = [
                ...oldData.taskCategories.flatMap((cat) => cat.tasks),
                ...oldData.uncategorizedTasks,
                ...oldData.archivedTasks,
              ];

              const targetTask = tasksPool.find(
                (task) => task.id === data.taskId,
              );

              // Processing Input
              const isArchiving = z
                .date()
                .safeParse(data?.data?.archivedAt).success;

              const isUnarchiving = data?.data?.archivedAt === null;

              if (targetTask) {
                // Process Target Task Update
                const taskCategory = targetTask.taskCategoryId
                  ? (oldData.taskCategories.find(
                      (cat) => cat.id === targetTask.taskCategoryId,
                    ) ?? null)
                  : null;

                const isArchived = !!targetTask?.archivedAt;

                const newTargetTask = {
                  ...targetTask,
                  ...data.data,
                };

                const should_NCTP_include_task = isArchived
                  ? isUnarchiving
                  : !isArchiving;

                const newCatTasksPool: TaskSelectType[] | null = taskCategory
                  ? [
                      ...taskCategory.tasks.filter(
                        (task) => task.id !== targetTask.id,
                      ),
                      ...(should_NCTP_include_task ? [newTargetTask] : []),
                    ]
                  : null;

                const newTaskCat: TaskCategoryWithTasks | null = taskCategory
                  ? {
                      ...taskCategory,
                      tasks: newCatTasksPool ?? taskCategory.tasks,
                    }
                  : null;

                const newCatsPool: TaskCategoryWithTasks[] = newTaskCat
                  ? [
                      ...oldData.taskCategories.filter(
                        (cat) => cat.id !== newTaskCat.id,
                      ),
                      newTaskCat,
                    ]
                  : oldData?.taskCategories;

                const should_NATP_include_task = isArchived
                  ? !isUnarchiving
                  : isArchiving;
                const newArchivedTasksPool = [
                  ...oldData.archivedTasks.filter(
                    (t) => t.id !== targetTask.id,
                  ),
                  ...(should_NATP_include_task ? [newTargetTask] : []),
                ];

                const should_NUTP_include_task = isArchived
                  ? isUnarchiving
                  : !isArchiving;

                const newUncatTaskPool = !taskCategory
                  ? [
                      ...oldData.uncategorizedTasks.filter(
                        (t) => t.id !== targetTask.id,
                      ),
                      ...(should_NUTP_include_task ? [newTargetTask] : []),
                    ]
                  : oldData.uncategorizedTasks;

                const newProjectDetail: CompleteProjectType = {
                  ...oldData,
                  taskCategories: newCatsPool,
                  archivedTasks: newArchivedTasksPool,
                  uncategorizedTasks: newUncatTaskPool,
                };

                // Date Update
                ctx.client.setQueryData(queryKey, newProjectDetail);
              }
            }

            return {
              projectDetail_ou: {
                oldData,
                queryKey,
              },
            };
          },
          onError(
            omr: ProjectDetail_OU | undefined,
            ctx: MutationFunctionContext,
          ) {
            if (omr?.projectDetail_ou) {
              ctx.client.setQueryData(
                omr.projectDetail_ou.queryKey,
                omr.projectDetail_ou.oldData,
              );
            }
          },
          onSettled(id: string | undefined, ctx: MutationFunctionContext) {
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
