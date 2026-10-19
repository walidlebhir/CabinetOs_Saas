import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import type { TopDoctor } from "@/components/dashboard/admin-dashboard/overview-data";

export function TopDoctors({ doctors }: { doctors: TopDoctor[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <div>
          <CardTitle>Activité des médecins</CardTitle>
          <CardDescription>Les plus sollicités ce mois-ci</CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <ul className="space-y-1.5">
          {doctors.map((doctor) => (
            <li
              key={doctor.id}
              className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-medos-frost"
            >
              <Avatar
                src={doctor.photoUrl}
                alt={doctor.name}
                fallback={doctor.initials}
                className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-medos-emerald-soft text-xs font-bold text-medos-emerald"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-medos-navy">
                  {doctor.name}
                </p>
                <p className="truncate text-xs text-medos-slate">
                  {doctor.specialty}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-medos-navy">
                  {doctor.consultations} RDV
                </p>
                <p className="text-xs text-medos-slate">
                  {doctor.amount.toLocaleString("fr-FR")} DH
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
