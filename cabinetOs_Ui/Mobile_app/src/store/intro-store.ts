import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type IntroState = {
  seen: boolean;
  _hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  markSeen: () => void;
  reset: () => void;
};

export const useIntroStore = create<IntroState>()(
  persist(
    (set) => ({
      seen: false,
      _hasHydrated: false,
      setHasHydrated: (value) => set({ _hasHydrated: value }),
      markSeen: () => set({ seen: true }),
      reset: () => set({ seen: false }),
    }),
    {
      name: 'medos-intro-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ seen: state.seen }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
