"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Clock3 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ActivityPoint } from "./overview-data";

const COULEUR_RENDEZVOUS = "var(--color-medos-teal)";
const COULEUR_ACCEPTES = "var(--color-medos-cyan)";

/**
 * Graphique en courbes alimente par GET /api/statistique/dashboard.
 * Deux series : le total des rendez-vous et ceux qui ont ete acceptes.
 */
export function ActivityTrendChart({ data, peakWindow }: { data: ActivityPoint[]; peakWindow: string }) {
  const total = data.reduce((sum, point) => sum + point.rendezvous, 0);
  const acceptes = data.reduce((sum, point) => sum + point.acceptes, 0);

  return (
    <Card className="min-w-0 overflow-hidden shadow-sm">
      <div className="h-0.5 w-full bg-gradient-to-r from-medos-teal via-medos-cyan to-transparent" aria-hidden />
      <CardHeader className="flex-col gap-4 border-b border-medos-line/70 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">Activité du jour</CardTitle>
            <span className="rounded-full bg-medos-frost px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-medos-teal">
              Aujourd’hui
            </span>
          </div>
          <CardDescription>Rendez-vous du jour · de 00 h à 23 h</CardDescription>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-medos-slate">
          <span className="inline-flex items-center gap-2 rounded-full border border-medos-line bg-medos-mist/60 px-2.5 py-1">
            <span className="h-0.5 w-4 rounded" style={{ backgroundColor: COULEUR_RENDEZVOUS }} aria-hidden />
            Rendez-vous
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-medos-line bg-medos-mist/60 px-2.5 py-1">
            <span className="h-0.5 w-4 rounded" style={{ backgroundColor: COULEUR_ACCEPTES }} aria-hidden />
            Acceptés
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-5">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 rounded-xl border border-medos-line bg-medos-mist/50 px-4 py-3">
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-semibold tabular-nums leading-none tracking-tight text-medos-navy">
              {total.toLocaleString("fr-FR")}
            </p>
            <p className="text-xs text-medos-slate">
              rendez-vous aujourd’hui ·{" "}
              <span className="font-semibold text-medos-success">{acceptes.toLocaleString("fr-FR")} acceptés</span>
            </p>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs text-medos-slate">
            <Clock3 className="h-3.5 w-3.5 text-medos-teal" aria-hidden />
            Pic : <span className="font-semibold text-medos-navy">{peakWindow}</span>
          </p>
        </div>

        {data.length === 0 || total === 0 ? (
          <div className="flex h-60 flex-col items-center justify-center gap-1.5 text-center">
            <p className="text-sm font-medium text-medos-navy">Aucun rendez-vous pour cette journée</p>
            <p className="text-xs text-medos-slate">Les rendez-vous des autres dates ne figurent pas dans cette vue journalière.</p>
          </div>
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} accessibilityLayer>
                <defs>
                  <linearGradient id="medosActivityFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-medos-teal)" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="var(--color-medos-teal)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 5" stroke="var(--color-medos-line)" />
                <XAxis
                  dataKey="time"
                  axisLine={false}
                  tickLine={false}
                  minTickGap={16}
                  tick={{ fontSize: 11, fill: "var(--color-medos-slate)" }}
                  dy={6}
                />
                <YAxis
                  width={28}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "var(--color-medos-slate)" }}
                />
                <Tooltip
                  cursor={{ stroke: "var(--color-medos-line)", strokeWidth: 1 }}
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: "var(--color-medos-line)",
                    backgroundColor: "var(--color-medos-panel)",
                    color: "var(--color-medos-navy)",
                    fontSize: 12,
                    boxShadow: "0 12px 30px -12px rgba(28,40,51,0.35)",
                  }}
                  formatter={(value, name) => [
                    Number(value).toLocaleString("fr-FR"),
                    String(name),
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="rendezvous"
                  name="Rendez-vous"
                  stroke="none"
                  fill="url(#medosActivityFill)"
                  isAnimationActive={false}
                  tooltipType="none"
                />
                <Line
                  type="monotone"
                  dataKey="rendezvous"
                  name="Rendez-vous"
                  stroke={COULEUR_RENDEZVOUS}
                  strokeWidth={2.5}
                  dot={{ r: 2.5, fill: COULEUR_RENDEZVOUS, strokeWidth: 0 }}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--color-medos-panel)" }}
                />
                <Line
                  type="monotone"
                  dataKey="acceptes"
                  name="Acceptés"
                  stroke={COULEUR_ACCEPTES}
                  strokeWidth={2.5}
                  strokeDasharray="5 4"
                  dot={{ r: 2.5, fill: COULEUR_ACCEPTES, strokeWidth: 0 }}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--color-medos-panel)" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
