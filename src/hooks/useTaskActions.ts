import { useMutation } from "@tanstack/react-query";
import { projectDetailCollections } from "../db/collections/project/projectDetail";
import { archivedTasksCollections } from "../db/collections/task/archivedTasks";
import { taskDetailCollections } from "../db/collections/task/taskDetail";
import type { TaskSelectType } from "../db/schema/t-task";
import { etm } from "../i18n/errorTranslation/init";
import { useTRPC } from "../lib/trpc/client/client";
import { Toaster } from "../utils/clientOnly/triggerToast";
import { useErrorTranslation } from "./useErrorTranslation";
import { useHandleQueryError } from "./useHandleQueryError";

/**
 * Task actions collections.
 *
 * IMPORTANT: Make sure task is exists before actions is called, will throw in development if task is undefined and action is called, will fire "Something went wrong" toast if task is undefined and action is called in production.
 *
 * @example
 *
 * ```
 * const task = useQuery({...config}) // TaskSelectType
 * const {delete} = useTaskActions(task);
 *
 * // Should always check against undefine task, if a button to delete a task exists when the data is not, something is wrong before you reached this point.
 * if(task){
 *  delete().mutate({taskId: task.id})
 * }
 *
 * ```
 *
 *
 * @returns Multiple actions.
 */
export const useTaskActions = ({
  task,
  setIsPending,
}: {
  task?: TaskSelectType;
  setIsPending?: (open: boolean) => void;
}) => {
  const { translate } = useErrorTranslation();
  const trpc = useTRPC();
  const { toast } = useHandleQueryError();

  const c_taskDetail = taskDetailCollections(trpc);
  const c_projectDetail = projectDetailCollections(trpc);
  const c_archivedTasks = archivedTasksCollections(trpc);

  // Update Task
  const updateMutation = useMutation({
    ...trpc.task.updateTask.mutationOptions(),

    onMutate: async (data, ctx) => {
      const taskDetail_ou_update = await c_taskDetail.ou.update.onMutate(
        task?.id,
        data,
        ctx,
      );

      const projectDetail_ou = await c_projectDetail.ou.tasks.update.onMutate(
        task?.projectId,
        data,
        ctx,
      );

      return {
        ...taskDetail_ou_update,
        ...projectDetail_ou,
      };
    },

    onError: (err, _var, omr, ctx) => {
      toast("task-update-failed", err, true);

      /**
       * Rollback: taskDetail
       */
      c_taskDetail.ou.update.onError(omr, ctx);

      /**
       * Rollback: projectDetail
       */
      c_projectDetail.ou.tasks.update.onError(omr, ctx);
    },

    onSuccess: () => {},

    onSettled: (_d, _err, _var, _omr, ctx) => {
      c_taskDetail.ou.update.onSettled(task?.id, ctx);
      c_projectDetail.ou.tasks.update.onSettled(task?.projectId, ctx);
      c_archivedTasks.ou.tasks.update.onSettled(ctx);
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    ...trpc.task.deleteTask.mutationOptions(),
    onMutate: (variables, ctx) => {
      const projectDetail_ou_tasks_delete =
        c_projectDetail.ou.tasks.delete.onMutate(task, variables, ctx);

      setIsPending?.(true);

      return {
        ...projectDetail_ou_tasks_delete,
      };
    },

    onError: (err, _var, omr, ctx) => {
      toast("task-deletion-failed", err, true);

      /**
       * Rollback: projectDetail
       */
      c_projectDetail.ou.tasks.delete.onError(omr, ctx);
    },

    onSuccess: (_d, variables, _omr, ctx) => {
      // Delete Task Detail Data
      c_taskDetail.ou.delete.onSuccess(variables, ctx);
    },

    onSettled: (_d, _e, _v, _omr, ctx) => {
      c_projectDetail.ou.tasks.delete.onSettled(task, ctx);
      setIsPending?.(false);
    },
  });

  /**
   * Helper function to either throw error or fire a toast.
   */
  const guard = () => {
    if (!task) {
      const msg = "Task is undefined, but action is called.";
      if (process.env.NODE_ENV === "development") {
        throw new Error(msg);
      } else {
        console.error(msg);
        const toast = new Toaster({
          title: translate(etm.unknown_error.construct()),
          trigger: true,
        });

        return toast;
      }
    }
  };

  return {
    // Delete Action
    delete: () => {
      guard();
      return deleteMutation;
    },

    // Update Action
    update: () => {
      guard();
      return updateMutation;
    },
  };
};
