import type { Metadata } from "next";
import { SuperAdminCabinetsManager } from "@/components/admin/super-admin/cabinets-manager";

export const metadata: Metadata = {
  title: "Cabinets",
};

export default function SuperAdminCabinetsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-medos-teal">
          Plateforme
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-medos-navy sm:text-3xl">
          Cabinets
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-medos-slate">
          Tous les cabinets inscrits sur la plateforme. Filtrez-les, consultez
          leur fiche détaillée et suspendez ou réactivez leur accès.
        </p>
      </div>

      <SuperAdminCabinetsManager />
    </div>
  );
}
