export type KpiStat = {
  id: string;
  label: string;
  value: string;
  change: string;
  changeLabel: string;
  trend: "up" | "down";
  icon:
    | "revenue"
    | "consultations"
    | "patients"
    | "occupancy"
    | "appointments"
    | "week"
    | "records"
    | "staff"
    | "pending";
};

export type ActivityPoint = {
  time: string;
  consultations: number;
  revenue: number;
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
  amount: number;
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

export const overviewKpis: KpiStat[] = [
  {
    id: "revenue",
    label: "Chiffre d'affaires",
    value: "32 450 DH",
    change: "+8,2 %",
    changeLabel: "vs hier",
    trend: "up",
    icon: "revenue",
  },
  {
    id: "consultations",
    label: "Consultations",
    value: "28",
    change: "+6,2 %",
    changeLabel: "vs hier",
    trend: "up",
    icon: "consultations",
  },
  {
    id: "patients",
    label: "Nouveaux patients",
    value: "12",
    change: "+3,7 %",
    changeLabel: "vs la semaine passée",
    trend: "up",
    icon: "patients",
  },
  {
    id: "occupancy",
    label: "Taux d'occupation",
    value: "94 %",
    change: "+4,1 %",
    changeLabel: "vs hier",
    trend: "up",
    icon: "occupancy",
  },
];

export const dailyActivity: ActivityPoint[] = [
  { time: "08h", consultations: 1, revenue: 900 },
  { time: "09h", consultations: 2, revenue: 1600 },
  { time: "10h", consultations: 3, revenue: 2800 },
  { time: "11h", consultations: 2, revenue: 2500 },
  { time: "12h", consultations: 1, revenue: 1300 },
  { time: "13h", consultations: 1, revenue: 1000 },
  { time: "14h", consultations: 2, revenue: 2100 },
  { time: "15h", consultations: 3, revenue: 3600 },
  { time: "16h", consultations: 4, revenue: 5600 },
  { time: "17h", consultations: 5, revenue: 6200 },
  { time: "18h", consultations: 4, revenue: 4850 },
];

export const peakWindow = "16h00 – 18h00";

export const specialtyShares: SpecialtyShare[] = [
  { label: "Médecine générale", count: 92, percent: 55, color: "#0d5c53" },
  { label: "Consultation de suivi", count: 67, percent: 40, color: "#22c55e" },
  { label: "Urgences", count: 9, percent: 5, color: "#e8b931" },
];

export const topDoctors: TopDoctor[] = [
  {
    id: "dr-1",
    name: "Dr. Oualid Alami",
    specialty: "Médecine générale",
    initials: "OA",
    consultations: 42,
    amount: 8450,
  },
  {
    id: "dr-2",
    name: "Dr. Salma Bennani",
    specialty: "Pédiatrie",
    initials: "SB",
    consultations: 36,
    amount: 7200,
  },
  {
    id: "dr-3",
    name: "Dr. Karim El Idrissi",
    specialty: "Cardiologie",
    initials: "KE",
    consultations: 29,
    amount: 6100,
  },
  {
    id: "dr-4",
    name: "Dr. Nadia Chraibi",
    specialty: "Dermatologie",
    initials: "NC",
    consultations: 24,
    amount: 4800,
  },
];

export const appointmentStatuses: AppointmentStatusShare[] = [
  { id: "honored", label: "Honorés", percent: 94, color: "#22c55e" },
  { id: "late", label: "En retard", percent: 4, color: "#f59e0b" },
  { id: "cancelled", label: "Annulés", percent: 2, color: "#ef4444" },
];

export const cabinetInsights: CabinetInsight[] = [
  {
    id: "peak",
    label: "Période la plus chargée",
    value: "16h00 – 18h00",
    detail: "Pic de consultations et de revenus",
    icon: "peak",
  },
  {
    id: "doctor",
    label: "Médecin le plus sollicité",
    value: "Dr. Oualid Alami",
    detail: "42 consultations ce mois-ci",
    icon: "doctor",
  },
  {
    id: "motive",
    label: "Motif principal",
    value: "Médecine générale",
    detail: "55 % des consultations du mois",
    icon: "motive",
  },
  {
    id: "average",
    label: "Revenu moyen / consultation",
    value: "≈ 1 159 DH",
    detail: "Sur les consultations d'aujourd'hui",
    icon: "average",
  },
];
