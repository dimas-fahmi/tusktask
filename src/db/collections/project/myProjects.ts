import type { MutationFunctionContext } from "@tanstack/react-query";
import type { ClientTRPCInstance } from "@/src/lib/trpc/client/client";
import type { GetMyProjectsProc } from "@/src/lib/trpc/router/project/getProjects";
import type {
  NewProjectVariable,
  OptimisticUpdateState,
} from "@/src/types/types";
import type { ProjectSelectType } from "../../schema/t-project";

export function myProjectsCollections(trpc: ClientTRPCInstance) {
  return {
    queryOptions() {
      return trpc.project.get.queryOptions({});
    },
    ou: {
      // CREATE
      create: {
        onMutate(
          variable: NewProjectVariable,
          ctx: MutationFunctionContext,
        ): {
          myProjects_ou_create: OptimisticUpdateState<GetMyProjectsProc> | null;
        } {
          const QK = trpc.project.get.queryKey();

          // Cancel Query
          ctx.client.cancelQueries({
            queryKey: QK,
          });

          const oldData = ctx.client.getQueryData(QK);

          if (!oldData) return { myProjects_ou_create: null };

          ctx.client.setQueryData(QK, () => {
            const tempUserId = oldData?.[0]?.userId;

            const newProject = {
              id: crypto.randomUUID(),
              name: "Untitled",
              createdAt: new Date(),
              iconId: "folder",
              isPrimary: false,
              description: null,
              lastCategoryOrderKey: null,
              lastTaskOrderKey: null,
              userId: tempUserId ?? crypto.randomUUID(),
              viewLayout: "list",
              ...variable,
              is_ou: true,
            } as ProjectSelectType;

            return [...oldData, newProject];
          });

          return {
            myProjects_ou_create: {
              oldData,
              queryKey: QK,
            },
          };
        },
        onError(
          omr:
            | {
                myProjects_ou_create: OptimisticUpdateState<GetMyProjectsProc> | null;
              }
            | undefined,
          ctx: MutationFunctionContext,
        ) {
          if (omr?.myProjects_ou_create) {
            ctx.client.setQueryData(
              omr.myProjects_ou_create.queryKey,
              omr.myProjects_ou_create.oldData,
            );
          }
        },
        onSettled(ctx: MutationFunctionContext) {
          ctx.client.invalidateQueries({
            queryKey: trpc.project.get.queryKey(),
          });
        },
      },
    },
  };
}
