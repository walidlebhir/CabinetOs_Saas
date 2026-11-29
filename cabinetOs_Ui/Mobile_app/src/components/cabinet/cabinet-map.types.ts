import type { CabinetHome } from '@/types/cabinet';
export type CabinetMapProps = {
  points: (CabinetHome & { latitude: number; longitude: number })[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onReset: () => void;
  region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
};
