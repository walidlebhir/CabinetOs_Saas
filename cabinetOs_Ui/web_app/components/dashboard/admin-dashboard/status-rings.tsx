import { ArrowUpRight, CalendarCheck2 } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AppointmentStatusShare } from "./overview-data";

export function StatusRings({ statuses }: { statuses: AppointmentStatusShare[] }) {
  return (
    <Card className="h-full overflow-hidden shadow-sm">
      <div className="h-0.5 w-full bg-gradient-to-r from-medos-cyan via-medos-teal to-transparent" aria-hidden />
      <CardHeader className="border-b border-medos-line/70">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">Suivi des rendez-vous</CardTitle>
            <CardDescription>Répartition du cabinet</CardDescription>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-medos-frost text-medos-teal">
            <CalendarCheck2 className="h-[18px] w-[18px]" aria-hidden />
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-5">
        <div className="mb-5 flex items-center gap-2 rounded-xl bg-medos-mist/60 px-4 py-3">
          <span className="h-1.5 w-1.5 rounded-full bg-medos-cyan" aria-hidden />
          <p className="text-xs leading-relaxed text-medos-slate">
            Répartition sur l’ensemble des rendez-vous du cabinet
          </p>
        </div>

        <ul className="space-y-4">
          {statuses.map((status) => (
            <li key={status.id}>
              <div className="mb-2 flex items-center justify-between gap-3 text-[13px]">
                <span className="inline-flex items-center gap-2 font-medium text-medos-ink">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: status.color }}
                    aria-hidden
                  />
                  {status.label}
                </span>
                <span className="font-semibold tabular-nums text-medos-navy">{status.percent} %</span>
              </div>
              <div
                role="progressbar"
                aria-label={status.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={status.percent}
                className="h-2 overflow-hidden rounded-full bg-medos-frost"
              >
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{ width: `${status.percent}%`, backgroundColor: status.color }}
                />
              </div>
            </li>
          ))}
        </ul>

        <Link
          href="/admin-cabinet/rendez-vous"
          className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-full border border-medos-line bg-card px-4 py-2.5 text-xs font-semibold text-medos-teal transition-colors hover:border-medos-teal/40 hover:bg-medos-frost"
        >
          Consulter les rendez-vous
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </CardContent>
    </Card>
  );
}
