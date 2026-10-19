export type CabinetStatus = "ACTIF" | "INACTIF";

export type AdminCabinet = {
  id: string;
  nom: string;
  specialite: string;
  ville: string;
  localisation: string | null;
  status: CabinetStatus;
  latitude: number | null;
  longitude: number | null;
};

export type CabinetPayload = {
  nom: string;
  specialite: string;
  ville: string;
  status: CabinetStatus;
  localisation: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type CabinetEmailConfig = {
  cabinetId: string;
  smtpHost: string | null;
  smtpPort: number | null;
  username: string | null;
  fromName: string | null;
  enabled: boolean;
};

export type CabinetEmailConfigPayload = {
  smtpHost: string;
  smtpPort: number;
  username: string;
  password: string | null;
  fromName: string;
  enabled: boolean;
};

export function statusLabel(status: CabinetStatus): string {
  return status === "ACTIF" ? "Actif" : "Inactif";
}
