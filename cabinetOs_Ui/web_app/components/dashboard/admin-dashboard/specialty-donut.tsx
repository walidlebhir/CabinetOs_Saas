import { PieChart } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { SpecialtyShare } from "./overview-data";

export function SpecialtyDonut({ data }: { data: SpecialtyShare[] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card className="h-full min-w-0 overflow-hidden shadow-sm">
      <div className="h-0.5 w-full bg-gradient-to-r from-medos-teal/80 to-transparent" aria-hidden />
      <CardHeader className="border-b border-medos-line/70">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">Motifs de consultation</CardTitle>
            <CardDescription>
              Ce mois-ci · {total.toLocaleString("fr-FR")} rendez-vous
            </CardDescription>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-medos-frost text-medos-teal">
            <PieChart className="h-[18px] w-[18px]" aria-hidden />
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-5">
        {data.length === 0 ? (
          <div className="flex h-56 flex-col items-center justify-center gap-1.5 text-center">
            <p className="text-sm font-medium text-medos-navy">Aucune donnée de spécialité</p>
            <p className="text-xs text-medos-slate">Les motifs apparaîtront après les premiers rendez-vous.</p>
          </div>
        ) : (
          <ul className="space-y-5">
            {data.map((item) => (
              <li key={item.label}>
                <div className="mb-2 flex items-start justify-between gap-3 text-[13px]">
                  <span className="inline-flex min-w-0 items-center gap-2 font-medium text-medos-ink">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: item.color }}
                      aria-hidden
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-medos-navy">
                    {item.percent} %
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-medos-frost" aria-hidden>
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] tabular-nums text-medos-slate">
                  {item.count.toLocaleString("fr-FR")} rendez-vous
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
