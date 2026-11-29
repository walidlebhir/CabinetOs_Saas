import type { Metadata } from "next";
import { SuperAdminSubscriptionsManager } from "@/components/admin/super-admin/subscriptions-manager";

export const metadata: Metadata = {
  title: "Plans et abonnements",
};

export default function SuperAdminAbonnementsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-medos-teal">
          Monétisation
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-medos-navy sm:text-3xl">
          Plans et abonnements
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-medos-slate">
          Le catalogue des offres proposées aux cabinets et le détail de chaque
          abonnement souscrit sur la plateforme.
        </p>
      </div>

      <SuperAdminSubscriptionsManager />
    </div>
  );
}
