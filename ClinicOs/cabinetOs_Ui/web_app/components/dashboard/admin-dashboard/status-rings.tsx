import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AppointmentStatusShare } from "@/components/dashboard/admin-dashboard/overview-data";

const RADIUS = 26;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function ProgressRing({
  percent,
  color,
  label,
}: {
  percent: number;
  color: string;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-20 w-20">
        <svg
          viewBox="0 0 64 64"
          role="img"
          aria-label={`${label} : ${percent} %`}
          className="h-full w-full"
        >
          <circle
            cx="32"
            cy="32"
            r={RADIUS}
            fill="none"
            strokeWidth="6"
            className="stroke-medos-frost"
          />
          <circle
            cx="32"
            cy="32"
            r={RADIUS}
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${(percent / 100) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            transform="rotate(-90 32 32)"
            style={{ stroke: color }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-base font-bold text-medos-navy">
          {percent}%
        </span>
      </div>
      <span className="text-xs font-medium text-medos-slate">{label}</span>
    </div>
  );
}

export function StatusRings({
  statuses,
}: {
  statuses: AppointmentStatusShare[];
}) {
  return (
    <Card className="h-full">
      <CardHeader>
        <div>
          <CardTitle>Statut des rendez-vous</CardTitle>
          <CardDescription>Répartition des rendez-vous d&apos;aujourd&apos;hui</CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-3 gap-2 pt-2">
          {statuses.map((status) => (
            <ProgressRing
              key={status.id}
              percent={status.percent}
              color={status.color}
              label={status.label}
            />
          ))}
        </div>

        <div className="mt-5 rounded-xl bg-medos-frost px-4 py-3">
          <p className="text-xs text-medos-slate">
            <span className="font-semibold text-medos-navy">94 %</span> des
            rendez-vous sont honorés — un taux conforme à vos objectifs de
            ponctualité.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
