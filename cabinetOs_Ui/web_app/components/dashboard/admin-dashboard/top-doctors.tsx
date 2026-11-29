import Link from "next/link";
import { ArrowUpRight, UsersRound } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import type { TopDoctor } from "./overview-data";

export function TopDoctors({ doctors }: { doctors: TopDoctor[] }) {
  const withRevenue = doctors.some((doctor) => typeof doctor.amount === "number");

  return (
    <Card className="h-full min-w-0 overflow-hidden shadow-sm">
      <CardHeader className="flex-wrap gap-3 border-b border-medos-line/70">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">Activité des médecins</CardTitle>
            <CardDescription>Rendez-vous ce mois-ci</CardDescription>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-medos-frost text-medos-teal">
            <UsersRound className="h-[18px] w-[18px]" aria-hidden />
          </span>
        </div>
        <Link
          href="/admin-cabinet/medecins"
          className="inline-flex items-center gap-1 text-xs font-semibold text-medos-teal underline-offset-4 transition-colors hover:text-medos-teal-dark hover:underline"
        >
          Voir l’équipe
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </CardHeader>
      <CardContent className="pt-4">
        {doctors.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center gap-1.5 text-center">
            <p className="text-sm font-medium text-medos-navy">Aucune activité médecin</p>
            <p className="text-xs text-medos-slate">Les rendez-vous du mois apparaîtront ici.</p>
          </div>
        ) : (
          <div className="medos-scroll overflow-x-auto">
            <table className="medos-data-table w-full text-left text-sm">
              <caption className="sr-only">Rendez-vous par médecin ce mois-ci</caption>
              <thead>
                <tr className="bg-medos-mist/40 text-[11px] uppercase tracking-wide text-medos-slate">
                  <th scope="col" className="pb-3 pr-4 font-semibold">Médecin</th>
                  <th scope="col" className="pb-3 px-2 text-right font-semibold">Rendez-vous</th>
                  {withRevenue && (
                    <th scope="col" className="pb-3 pl-4 text-right font-semibold">Revenus</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {doctors.map((doctor, index) => (
                  <tr
                    key={doctor.id}
                    className="transition-colors odd:bg-medos-mist/40 hover:bg-medos-frost/60"
                  >
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <span className="w-4 shrink-0 text-center text-[11px] font-semibold tabular-nums text-medos-slate/70">
                          {index + 1}
                        </span>
                        <Avatar
                          src={doctor.photoUrl}
                          alt={doctor.name}
                          fallback={doctor.initials}
                          className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-medos-teal/10 bg-medos-frost text-xs font-semibold text-medos-teal"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-medos-navy">{doctor.name}</p>
                          <p className="mt-0.5 truncate text-xs text-medos-slate">{doctor.specialty}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-3 text-right font-semibold tabular-nums text-medos-navy">
                      {doctor.consultations}
                    </td>
                    {withRevenue && (
                      <td className="whitespace-nowrap py-3 pl-4 text-right tabular-nums text-medos-navy">
                        {(doctor.amount ?? 0).toLocaleString("fr-FR")} DH
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
