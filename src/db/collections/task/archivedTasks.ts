import type { MutationFunctionContext } from "@tanstack/react-query";
import type { ClientTRPCInstance } from "@/src/lib/trpc/client/client";

export const archivedTasksCollections = (trpc: ClientTRPCInstance) => {
  const queryOptions = trpc.task.getTasks.queryOptions({
    isArchived: true,
  });

  return {
    queryOptions,
    ou: {
      tasks: {
        update: {
          onSettled: (ctx: MutationFunctionContext) => {
            ctx.client.invalidateQueries({
              queryKey: queryOptions.queryKey,
            });
          },
        },
      },
    },
  };
};
