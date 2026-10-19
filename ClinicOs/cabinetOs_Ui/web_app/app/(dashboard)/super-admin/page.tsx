import { PlatformOverview } from "@/components/dashboard/super-admin";

export default function SuperAdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-medos-teal">
          Plateforme
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-medos-navy sm:text-3xl">
          Tableau de bord
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-medos-slate">
          Vue d&apos;ensemble de l&apos;activité de tous les cabinets de la
          plateforme : comptes, activité clinique et revenus d&apos;abonnement.
        </p>
      </div>

      <PlatformOverview />
    </div>
  );
}
