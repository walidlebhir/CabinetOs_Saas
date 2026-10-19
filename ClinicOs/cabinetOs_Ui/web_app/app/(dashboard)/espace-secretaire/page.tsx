import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { DashboardPageContainer } from "@/components/dashboard/dashboard-shell";
import { KpiGrid } from "@/components/dashboard/admin-dashboard/kpi-card";
import { WeekLineChart } from "@/components/dashboard/week-line-chart";
import {
  secretaireStats,
  secretaireWeeklyAppointments,
} from "@/components/dashboard/secretaire-dashboard/data";

export default function SecretaireDashboardPage() {
  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <DashboardPageContainer>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-medos-slate">
            {today}
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-medos-navy sm:text-2xl">
            Bienvenue
          </h1>
          <p className="mt-1 text-sm text-medos-slate">
            Suivez l&apos;activité du cabinet et les rendez-vous du jour.
          </p>
        </div>

        <Link
          href="/espace-secretaire/rendez-vous"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-medos-line bg-white px-3.5 text-sm font-medium text-medos-navy shadow-sm transition-colors hover:border-medos-emerald/40 hover:bg-medos-emerald-soft/60"
        >
          <CalendarPlus className="h-4 w-4 text-medos-emerald" />
          Gérer les rendez-vous
        </Link>
      </header>

      <KpiGrid stats={secretaireStats} />

      <WeekLineChart
        title="Rendez-vous de la semaine"
        description="Nombre de rendez-vous planifiés par jour"
        data={secretaireWeeklyAppointments}
      />
    </DashboardPageContainer>
  );
}
