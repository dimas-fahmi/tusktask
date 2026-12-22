import { useQuery } from "@tanstack/react-query";
import { authClient } from "../auth/client";
import { useMyData } from "./useMyData";

export const useGetPasskeys = () => {
  const { data: myData } = useMyData();

  return useQuery({
    queryKey: ["passkeys"],
    enabled: !!myData?.id,
    queryFn: async () => {
      const { data: passkeys, error } =
        await authClient.passkey.listUserPasskeys();

      if (error) {
        throw new Error(error?.message);
      }

      return passkeys;
    },
  });
};
