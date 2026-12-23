import { useQuery } from "@tanstack/react-query";
import { getQueryClient, useTRPC } from "../lib/trpc/client/client";

export const useMyData = () => {
  const trpc = useTRPC();
  const opts = trpc.myData.get.queryOptions();
  const qc = getQueryClient();

  return {
    ...useQuery({
      ...opts,
      retry: (count, error) => {
        if (error?.data?.code === "UNAUTHORIZED") {
          qc.setQueryData(opts.queryKey, null);
          return false;
        }

        return count < 1;
      },
    }),
    queryKey: opts.queryKey,
  };
};
