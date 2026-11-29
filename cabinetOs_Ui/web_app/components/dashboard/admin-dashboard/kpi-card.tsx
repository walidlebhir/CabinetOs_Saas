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
  UserCog,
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
  secretary: UserCog,
  pending: Clock,
};

export function KpiCard({ stat }: { stat: KpiStat }) {
  const Icon = KPI_ICONS[stat.icon];
  const up = stat.trend === "up";

  return (
    <article className="medos-spotlight group relative overflow-hidden rounded-2xl border border-medos-line bg-gradient-to-b from-card to-medos-mist/30 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-medos-teal/35 hover:shadow-md hover:shadow-medos-navy/5">
      <span
        aria-hidden
        className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-medos-teal/45 to-transparent opacity-70"
      />
      <div className="flex items-start justify-between gap-3">
        <p className="pt-0.5 text-[13px] font-medium leading-snug text-medos-slate">
          {stat.label}
        </p>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-medos-teal/10 bg-medos-frost text-medos-teal transition-colors group-hover:bg-medos-teal group-hover:text-white">
          <Icon className="h-[18px] w-[18px]" aria-hidden />
        </span>
      </div>

      <p className="mt-4 text-[30px] font-semibold leading-none tabular-nums tracking-tight text-medos-navy">
        {stat.value}
      </p>

      {(stat.change || stat.changeLabel) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-medos-line/70 pt-3">
          {stat.change && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                up
                  ? "bg-medos-success-soft text-medos-success"
                  : "bg-medos-danger-soft text-medos-danger"
              )}
            >
              {up ? (
                <TrendingUp className="h-3 w-3" aria-hidden />
              ) : (
                <TrendingDown className="h-3 w-3" aria-hidden />
              )}
              {stat.change}
            </span>
          )}
          {stat.changeLabel && (
            <span className="text-[11px] leading-snug text-medos-slate">
              {stat.changeLabel}
            </span>
          )}
        </div>
      )}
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
