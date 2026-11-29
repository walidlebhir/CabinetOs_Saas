/**
 * Types du tableau de bord admin cabinet.
 *
 * Les valeurs ne sont plus decodees ici : elles proviennent de
 * GET /api/statistique/dashboard (feature backend "statistique").
 */
export type KpiStat = {
  id: string;
  label: string;
  value: string;
  change?: string;
  changeLabel?: string;
  trend?: "up" | "down";
  icon:
    | "revenue"
    | "consultations"
    | "patients"
    | "occupancy"
    | "appointments"
    | "week"
    | "records"
    | "staff"
    | "secretary"
    | "pending";
};

export type ActivityPoint = {
  time: string;
  rendezvous: number;
  acceptes: number;
};

export type SpecialtyShare = {
  label: string;
  count: number;
  percent: number;
  color: string;
};

export type TopDoctor = {
  id: string;
  name: string;
  specialty: string;
  initials: string;
  photoUrl?: string;
  consultations: number;
  amount?: number;
};

export type AppointmentStatusShare = {
  id: "honored" | "late" | "cancelled";
  label: string;
  percent: number;
  color: string;
};

export type CabinetInsight = {
  id: string;
  label: string;
  value: string;
  detail: string;
  icon: "peak" | "doctor" | "average" | "motive";
};
