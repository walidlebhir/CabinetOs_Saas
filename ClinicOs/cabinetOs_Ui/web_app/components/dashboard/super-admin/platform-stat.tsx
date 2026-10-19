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
    <article className="group relative overflow-hidden rounded-xl border border-medos-line bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-medos-teal/40 hover:shadow-md hover:shadow-medos-navy/5">
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1 bg-medos-teal transition-opacity group-hover:opacity-80"
      />
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-medos-frost text-medos-teal">
          <Icon className="h-[18px] w-[18px]" />
        </span>
        {stat.hint && (
          <span className="rounded-full bg-medos-mist px-2.5 py-0.5 text-xs font-semibold text-medos-slate">
            {stat.hint}
          </span>
        )}
      </div>
      <p className="mt-4 text-2xl font-bold tracking-tight text-medos-navy">
        {stat.value}
      </p>
      <p className="mt-1 text-sm font-medium text-medos-ink">{stat.title}</p>
      <p className="mt-0.5 text-xs text-medos-slate">{stat.description}</p>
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
