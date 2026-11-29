import type { LucideIcon } from "lucide-react";
import { Activity, Clock, Sparkles, Stethoscope, Wallet } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CabinetInsight } from "@/components/dashboard/admin-dashboard/overview-data";

const INSIGHT_ICONS: Record<CabinetInsight["icon"], LucideIcon> = {
  peak: Clock,
  doctor: Stethoscope,
  motive: Activity,
  average: Wallet,
};

export function CabinetInsights({ insights }: { insights: CabinetInsight[] }) {
  return (
    <Card className="overflow-hidden shadow-sm">
      <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-medos-cyan/50 to-transparent" aria-hidden />
      <CardHeader className="border-b border-medos-line/70">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">Repères du cabinet</CardTitle>
            <CardDescription>Points clés de l’activité et de l’équipe</CardDescription>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-medos-frost text-medos-teal">
            <Sparkles className="h-[18px] w-[18px]" aria-hidden />
          </span>
        </div>
      </CardHeader>

      <CardContent className="pt-5">
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {insights.map((insight, index) => {
            const Icon = INSIGHT_ICONS[insight.icon];
            return (
              <li
                key={insight.id}
                className="flex items-start gap-3 xl:border-l xl:border-medos-line/70 xl:pl-5 xl:first:border-l-0 xl:first:pl-0"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-medos-frost text-medos-teal">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-medos-slate">
                    {insight.label}
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-medos-navy" title={insight.value}>
                    {insight.value}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-medos-slate">
                    {insight.detail}
                  </p>
                </div>
                <span className="sr-only">Repère {index + 1}</span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
