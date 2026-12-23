import type { MouseEvent } from "react";
import { create } from "zustand";

export type VeriftyTOTPData = {
  onRequest?: (e: MouseEvent<HTMLButtonElement>) => void;
  onSuccess?: () => void;
  onError?: () => void;
  onCancel?: (e: MouseEvent<HTMLButtonElement>) => void;
};

export interface VerifyTOTPStore {
  data: VeriftyTOTPData | null;
  openDialog: (data: VeriftyTOTPData | null) => void;
  value: string;
  setValue: (value: string) => void;
  error: boolean;
  setError: (error: boolean) => void;
  reset: () => void;
}

export const useVerifyTOTP = create<VerifyTOTPStore>((set) => ({
  data: null,
  value: "",
  setValue: (value) => set({ value }),
  openDialog: (data) => set({ data }),
  error: false,
  setError: (error) => set({ error }),
  reset: () => set({ data: null, value: "", error: false }),
}));
