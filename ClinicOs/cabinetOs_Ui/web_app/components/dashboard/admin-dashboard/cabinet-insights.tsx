import type { LucideIcon } from "lucide-react";
import {
  Clock,
  Stethoscope,
  Activity,
  Wallet,
  Sparkles,
} from "lucide-react";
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
    <Card className="h-full border-medos-emerald-soft bg-medos-emerald-soft/70 shadow-none">
      <CardHeader>
        <div>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-medos-emerald" />
            Analyses &amp; insights
          </CardTitle>
          <CardDescription>
            Points clés de la performance du cabinet
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <ul className="space-y-3">
          {insights.map((insight) => {
            const Icon = INSIGHT_ICONS[insight.icon];
            return (
              <li
                key={insight.id}
                className="flex items-start gap-3 rounded-xl bg-white/80 p-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-medos-emerald-soft text-medos-emerald">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-medos-slate">
                    {insight.label}
                  </p>
                  <p className="text-sm font-semibold text-medos-navy">
                    {insight.value}
                  </p>
                  <p className="mt-0.5 text-xs text-medos-slate">
                    {insight.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
