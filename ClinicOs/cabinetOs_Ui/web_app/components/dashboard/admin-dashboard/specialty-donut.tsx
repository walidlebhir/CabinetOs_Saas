"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { SpecialtyShare } from "@/components/dashboard/admin-dashboard/overview-data";

function SpecialtyTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{
    payload?: { label?: string; count?: number; percent?: number };
  }>;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-xl border border-medos-line bg-white px-3.5 py-2.5 shadow-md shadow-medos-navy/10">
      <p className="text-sm font-semibold text-medos-navy">{item.label}</p>
      <p className="mt-0.5 text-xs text-medos-slate">
        {item.count} consultations · {item.percent} %
      </p>
    </div>
  );
}

export function SpecialtyDonut({ data }: { data: SpecialtyShare[] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card className="h-full">
      <CardHeader>
        <div>
          <CardTitle>Répartition des consultations</CardTitle>
          <CardDescription>Par spécialité · ce mois-ci</CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <div className="relative mx-auto h-52 w-full max-w-[15rem]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<SpecialtyTooltip />} />
              <Pie
                data={data}
                dataKey="count"
                nameKey="label"
                innerRadius="68%"
                outerRadius="92%"
                paddingAngle={3}
                cornerRadius={5}
                stroke="none"
              >
                {data.map((item) => (
                  <Cell key={item.label} fill={item.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tracking-tight text-medos-navy">
              {total}
            </span>
            <span className="mt-0.5 text-xs font-medium text-medos-slate">
              Total consultations
            </span>
          </div>
        </div>

        <ul className="mt-5 space-y-2.5">
          {data.map((item) => (
            <li
              key={item.label}
              className="flex items-center gap-3 rounded-lg px-2 py-1 transition-colors hover:bg-medos-frost"
            >
              <span
                aria-hidden
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm font-medium text-medos-ink">
                {item.label}
              </span>
              <span className="ml-auto text-sm font-semibold text-medos-navy">
                {item.count}
              </span>
              <span className="w-11 text-right text-xs text-medos-slate">
                {item.percent} %
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
