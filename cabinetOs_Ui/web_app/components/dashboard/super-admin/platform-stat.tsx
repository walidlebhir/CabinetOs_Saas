import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type PlatformStat = {
  id: string;
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  hint?: string;
};

export function PlatformStatCard({ stat }: { stat: PlatformStat }) {
  const Icon = stat.icon;

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-medos-line bg-gradient-to-b from-card to-medos-mist/30 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-medos-teal/35 hover:shadow-md hover:shadow-medos-navy/5">
      <span
        aria-hidden
        className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-medos-teal/50 to-transparent opacity-80"
      />
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-medos-teal/10 bg-medos-frost text-medos-teal transition-colors group-hover:bg-medos-teal group-hover:text-white">
          <Icon className="h-[18px] w-[18px]" aria-hidden />
        </span>
        {stat.hint && (
          <span className="rounded-full border border-medos-line bg-medos-mist/70 px-2.5 py-0.5 text-[11px] font-semibold text-medos-slate">
            {stat.hint}
          </span>
        )}
      </div>
      <p className="mt-4 text-[26px] font-semibold leading-none tabular-nums tracking-tight text-medos-navy">
        {stat.value}
      </p>
      <p className="mt-3 text-[13px] font-semibold text-medos-ink">{stat.title}</p>
      <p className="mt-0.5 text-[11px] leading-snug text-medos-slate">{stat.description}</p>
    </article>
  );
}

export function PlatformStatsGrid({
  stats,
  className,
}: {
  stats: PlatformStat[];
  className?: string;
}) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>
      {stats.map((stat) => (
        <PlatformStatCard key={stat.id} stat={stat} />
      ))}
    </div>
  );
}
