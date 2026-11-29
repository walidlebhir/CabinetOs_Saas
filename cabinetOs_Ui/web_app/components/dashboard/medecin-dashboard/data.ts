import type { KpiStat } from "@/components/dashboard/admin-dashboard/overview-data";
import type { LineChartPoint } from "@/components/dashboard/week-line-chart";

export const medecinStats: KpiStat[] = [
  {
    id: "today",
    label: "Rendez-vous aujourd'hui",
    value: "6",
    change: "+2",
    changeLabel: "vs hier",
    trend: "up",
    icon: "appointments",
  },
  {
    id: "week",
    label: "Rendez-vous cette semaine",
    value: "28",
    change: "+5",
    changeLabel: "vs semaine dernière",
    trend: "up",
    icon: "week",
  },
  {
    id: "patients",
    label: "Patients suivis",
    value: "42",
    change: "+3",
    changeLabel: "depuis le mois dernier",
    trend: "up",
    icon: "patients",
  },
  {
    id: "records",
    label: "Dossiers créés",
    value: "57",
    change: "+9",
    changeLabel: "depuis le mois dernier",
    trend: "up",
    icon: "records",
  },
];

export const medecinWeeklyAppointments: LineChartPoint[] = [
  { label: "Lun", value: 5 },
  { label: "Mar", value: 7 },
  { label: "Mer", value: 4 },
  { label: "Jeu", value: 6 },
  { label: "Ven", value: 8 },
  { label: "Sam", value: 2 },
  { label: "Dim", value: 0 },
];
