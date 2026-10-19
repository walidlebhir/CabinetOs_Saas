import type { Metadata } from "next";
import { SuperAdminUsersManager } from "@/components/admin/super-admin/users-manager";

export const metadata: Metadata = {
  title: "Utilisateurs",
};

export default function SuperAdminUsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-medos-teal">
          Plateforme
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-medos-navy sm:text-3xl">
          Utilisateurs
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-medos-slate">
          Tous les comptes de la plateforme, filtrables par rôle et par état.
          Chaque compte est rattaché à son rôle et, quand elle existe, à son
          cabinet.
        </p>
      </div>

      <SuperAdminUsersManager />
    </div>
  );
}
