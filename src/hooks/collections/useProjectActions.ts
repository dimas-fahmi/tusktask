"use client";

import { useMutation } from "@tanstack/react-query";
import { myProjectsCollections } from "@/src/db/collections/project/myProjects";
import { useTRPC } from "@/src/lib/trpc/client/client";
import { useHandleQueryError } from "../useHandleQueryError";

const useProjectActions = () => {
  const trpc = useTRPC();

  const c_myProjects = myProjectsCollections(trpc);

  const { toast } = useHandleQueryError();

  const create = useMutation({
    ...trpc.project.create.mutationOptions(),
    onMutate: (variable, ctx) => {
      // My Projects Collections OU
      const myProjects_ou_create = c_myProjects.ou.create.onMutate(
        variable,
        ctx,
      );

      return {
        ...myProjects_ou_create,
      };
    },
    onError: (err, _var, omr, ctx) => {
      toast("error-failed-creating-project", err);
      c_myProjects.ou.create.onError(omr, ctx);
    },
    onSuccess: () => {},
    onSettled: (_data, _err, _var, _omr, ctx) => {
      c_myProjects.ou.create.onSettled(ctx);
    },
  });

  return {
    create() {
      // TODO: Check here...
      return create;
    },

    // TODO: Delete, Update...
  };
};

export default useProjectActions;
