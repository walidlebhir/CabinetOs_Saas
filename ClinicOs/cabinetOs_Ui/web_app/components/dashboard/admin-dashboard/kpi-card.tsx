import type { LucideIcon } from "lucide-react";
import {
  Banknote,
  CalendarDays,
  CalendarRange,
  Clock,
  FolderOpen,
  Gauge,
  Stethoscope,
  TrendingUp,
  TrendingDown,
  UserPlus,
} from "lucide-react";
import type { KpiStat } from "@/components/dashboard/admin-dashboard/overview-data";
import { cn } from "@/lib/utils";

const KPI_ICONS: Record<KpiStat["icon"], LucideIcon> = {
  revenue: Banknote,
  consultations: Stethoscope,
  patients: UserPlus,
  occupancy: Gauge,
  appointments: CalendarDays,
  week: CalendarRange,
  records: FolderOpen,
  staff: Stethoscope,
  pending: Clock,
};

export function KpiCard({ stat }: { stat: KpiStat }) {
  const Icon = KPI_ICONS[stat.icon];
  const up = stat.trend === "up";

  return (
    <article className="rounded-2xl border border-medos-line bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-medos-navy/5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-medos-slate">
          {stat.label}
        </p>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-medos-emerald-soft text-medos-emerald">
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>

      <p className="mt-3 text-3xl font-bold tracking-tight text-medos-navy">
        {stat.value}
      </p>

      <div className="mt-2 flex items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
            up
              ? "bg-medos-emerald-soft text-medos-emerald"
              : "bg-red-50 text-red-600"
          )}
        >
          {up ? (
            <TrendingUp className="h-3 w-3" />
          ) : (
            <TrendingDown className="h-3 w-3" />
          )}
          {stat.change}
        </span>
        <span className="text-xs text-medos-slate">{stat.changeLabel}</span>
      </div>
    </article>
  );
}

export function KpiGrid({ stats }: { stats: KpiStat[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <KpiCard key={stat.id} stat={stat} />
      ))}
    </div>
  );
}
