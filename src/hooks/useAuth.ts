import { useRouter } from "next/navigation";
import { useCallback } from "react";
import route from "../app/route";
import { authClient } from "../auth/client";
import type { SocialProviderName } from "../auth/social";
import { getQueryClient } from "../lib/trpc/client/client";
import { useMyData } from "./useMyData";

type SetIsPendingF = (pending: boolean) => void;

type RequestCallbacks = {
  onSuccess?: () => void;
  onError?: () => void;
  onRequest?: () => void;
};

export type SignInConfigs = {
  callbackUrl?: string;
  errorCallbackUrl?: string;
  requestCallbacks?: RequestCallbacks;
};

export type SignOutConfigs = Omit<SignInConfigs, "errorCallbackUrl"> & {
  redirectNow?: string;
};

export const useAuth = () => {
  const { queryKey: myDataQK } = useMyData();
  const qc = getQueryClient();

  const router = useRouter();

  const socialSignin = useCallback(
    async (
      provider: SocialProviderName,
      config?: SignInConfigs,
      setIsPending?: SetIsPendingF,
    ) => {
      setIsPending?.(true);

      const response = await authClient.signIn.social({
        provider,
        callbackURL: config?.callbackUrl,
        errorCallbackURL: config?.callbackUrl,
        fetchOptions: {
          ...(config?.requestCallbacks ?? {}),
        },
      });

      if (!response?.error) {
        qc.invalidateQueries({ queryKey: myDataQK });
      }

      setIsPending?.(false);

      return response;
    },
    [myDataQK, qc.invalidateQueries],
  );

  const signOut = useCallback(
    async (configs?: SignOutConfigs) => {
      const response = await authClient.signOut({
        callbackURL: configs?.callbackUrl,
        fetchOptions: {
          ...(configs?.requestCallbacks ?? {}),
        },
      });

      router.push(configs?.redirectNow || route.signin());

      if (!response?.error) {
        qc.invalidateQueries({
          queryKey: myDataQK,
        });
      }

      return response;
    },
    [qc.invalidateQueries, myDataQK, router],
  );

  return {
    socialSignin,
    signOut,
  };
};
