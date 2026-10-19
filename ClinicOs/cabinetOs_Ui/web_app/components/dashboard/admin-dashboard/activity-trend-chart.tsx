"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ActivityPoint } from "@/components/dashboard/admin-dashboard/overview-data";

type TooltipEntry = {
  dataKey?: unknown;
  value?: unknown;
};

function ActivityTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: ReadonlyArray<TooltipEntry>;
  label?: unknown;
}) {
  if (!active || !payload?.length) return null;

  const consultations = Number(
    payload.find((entry) => entry.dataKey === "consultations")?.value ?? 0
  );
  const revenue = Number(
    payload.find((entry) => entry.dataKey === "revenue")?.value ?? 0
  );

  return (
    <div className="rounded-xl border border-medos-line bg-white px-3.5 py-2.5 shadow-md shadow-medos-navy/10">
      <p className="text-xs font-semibold text-medos-slate">{String(label)}</p>
      <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-medos-emerald">
        <span className="h-2 w-2 rounded-full bg-medos-emerald" />
        {consultations} consultation{consultations > 1 ? "s" : ""}
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#c9971c]">
        <span className="h-2 w-2 rounded-full bg-[#e8b931]" />
        {revenue.toLocaleString("fr-FR")} DH
      </p>
    </div>
  );
}

export function ActivityTrendChart({
  data,
  peakWindow,
}: {
  data: ActivityPoint[];
  peakWindow: string;
}) {
  const maxPoint = data.reduce(
    (best, point) => (point.consultations > best.consultations ? point : best),
    data[0]
  );
  const totalRevenue = data
    .reduce((sum, point) => sum + point.revenue, 0)
    .toLocaleString("fr-FR");

  return (
    <Card className="h-full">
      <CardHeader>
        <div>
          <CardTitle>Volume d&apos;activité &amp; revenus</CardTitle>
          <CardDescription>
            Consultations et revenus générés aujourd&apos;hui
          </CardDescription>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-xs font-medium text-medos-slate">
            <span className="h-2.5 w-2.5 rounded-full bg-medos-emerald" />
            Consultations
          </span>
          <span className="flex items-center gap-1.5 text-xs font-medium text-medos-slate">
            <span className="h-2.5 w-2.5 rounded-full bg-[#e8b931]" />
            Revenus
          </span>
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-60 w-full sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 8, right: 4, bottom: 0, left: 4 }}
            >
              <defs>
                <linearGradient
                  id="overview-consultations"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#0d5c53" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#0d5c53" stopOpacity={0} />
                </linearGradient>
                <linearGradient
                  id="overview-revenue"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#e8b931" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#e8b931" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                vertical={false}
                strokeDasharray="3 4"
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="time"
                tickLine={false}
                axisLine={false}
                minTickGap={24}
                tick={{ fontSize: 11, fill: "#64748b" }}
              />
              <YAxis yAxisId="consultations" hide domain={[0, "dataMax + 2"]} />
              <YAxis yAxisId="revenue" hide orientation="right" />
              <Tooltip content={<ActivityTooltip />} cursor={false} />

              <Area
                yAxisId="consultations"
                type="monotone"
                dataKey="consultations"
                stroke="#0d5c53"
                strokeWidth={2.5}
                fill="url(#overview-consultations)"
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "#ffffff" }}
              />
              <Area
                yAxisId="revenue"
                type="monotone"
                dataKey="revenue"
                stroke="#e8b931"
                strokeWidth={2.5}
                fill="url(#overview-revenue)"
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "#ffffff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-5 grid gap-4 rounded-xl bg-medos-emerald p-4 text-white sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-white/70">
              Heure de pointe
            </p>
            <p className="mt-0.5 text-sm font-semibold">{peakWindow}</p>
          </div>
          <div className="sm:border-l sm:border-white/15 sm:pl-4">
            <p className="text-[11px] font-medium uppercase tracking-wide text-white/70">
              Consultations au pic
            </p>
            <p className="mt-0.5 text-sm font-semibold">
              {maxPoint.consultations} à {maxPoint.time}
            </p>
          </div>
          <div className="sm:border-l sm:border-white/15 sm:pl-4">
            <p className="text-[11px] font-medium uppercase tracking-wide text-white/70">
              Revenu total du jour
            </p>
            <p className="mt-0.5 text-sm font-semibold">{totalRevenue} DH</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
