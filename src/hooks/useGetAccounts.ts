import * as Sentry from "@sentry/nextjs";
import { useQuery } from "@tanstack/react-query";
import { authClient } from "../auth/client";
import { useMyData } from "./useMyData";

export const useGetAccounts = () => {
  const { data: myData } = useMyData();
  const queryKey = ["accounts"];

  return {
    ...useQuery({
      queryKey,
      enabled: !!myData?.id,
      queryFn: async () => {
        return await Sentry.withScope(async (scope) => {
          scope.setTag("function", "useGetAccounts");
          scope.setTag("step", "Fetching accounts");
          const { data: accounts, error } = await authClient.listAccounts();

          if (error) {
            scope.captureException(error);
            throw new Error(error?.message);
          }

          return accounts;
        });
      },
    }),
    queryKey,
  };
};
