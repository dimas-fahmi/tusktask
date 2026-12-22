import { create } from "zustand";

export interface TOTPStore {
  value: string | null;
  openDialog: (value: string) => void;
}

export const useTOTP = create<TOTPStore>((set) => ({
  value: null,
  openDialog: (value) => set({ value }),
}));
