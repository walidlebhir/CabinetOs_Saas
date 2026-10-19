import { create } from "zustand";

type LoadingStore = {
  activeRequests: number;
  begin: () => void;
  end: () => void;
};

export const useLoadingStore = create<LoadingStore>((set) => ({
  activeRequests: 0,
  begin: () => set((state) => ({ activeRequests: state.activeRequests + 1 })),
  end: () =>
    set((state) => ({
      activeRequests: Math.max(0, state.activeRequests - 1),
    })),
}));