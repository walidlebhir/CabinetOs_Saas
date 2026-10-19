import type { KpiStat } from "@/components/dashboard/admin-dashboard/overview-data";
import type { LineChartPoint } from "@/components/dashboard/week-line-chart";

export const secretaireStats: KpiStat[] = [
  {
    id: "today",
    label: "Rendez-vous aujourd'hui",
    value: "12",
    change: "+4",
    changeLabel: "vs hier",
    trend: "up",
    icon: "appointments",
  },
  {
    id: "patients",
    label: "Patients au fichier",
    value: "214",
    change: "+18",
    changeLabel: "depuis le mois dernier",
    trend: "up",
    icon: "patients",
  },
  {
    id: "staff",
    label: "Médecins actifs",
    value: "5",
    change: "+1",
    changeLabel: "ce trimestre",
    trend: "up",
    icon: "staff",
  },
  {
    id: "pending",
    label: "RDV en attente",
    value: "4",
    change: "-3",
    changeLabel: "vs hier",
    trend: "down",
    icon: "pending",
  },
];

export const secretaireWeeklyAppointments: LineChartPoint[] = [
  { label: "Lun", value: 14 },
  { label: "Mar", value: 11 },
  { label: "Mer", value: 16 },
  { label: "Jeu", value: 13 },
  { label: "Ven", value: 18 },
  { label: "Sam", value: 7 },
  { label: "Dim", value: 0 },
];
