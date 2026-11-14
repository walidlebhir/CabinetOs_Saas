"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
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

export type LineChartPoint = {
  label: string;
  value: number;
};

function PointTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: unknown }>;
  label?: unknown;
}) {
  if (!active || !payload?.length) return null;

  const value = Number(payload[0]?.value ?? 0);

  return (
    <div className="rounded-xl border border-medos-line bg-white px-3.5 py-2.5 shadow-md shadow-medos-navy/10">
      <p className="text-xs font-semibold text-medos-slate">{String(label)}</p>
      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-medos-emerald">
        <span className="h-2 w-2 rounded-full bg-medos-emerald" />
        {value} rendez-vous
      </p>
    </div>
  );
}

export function WeekLineChart({
  title,
  description,
  data,
}: {
  title: string;
  description?: string;
  data: LineChartPoint[];
}) {
  return (
    <Card className="h-full">
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 8, right: 8, bottom: 0, left: 8 }}
            >
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 4"
                stroke="#E3ECEA"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#7F8C8D" }}
              />
              <YAxis hide domain={[0, "dataMax + 2"]} />
              <Tooltip content={<PointTooltip />} cursor={false} />

              <Line
                type="monotone"
                dataKey="value"
                stroke="#117A65"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#117A65", strokeWidth: 0 }}
                activeDot={{ r: 5, strokeWidth: 2, stroke: "#ffffff" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
