import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/auth/role-guard";

export const metadata: Metadata = {
  title: "Espace Secrétaire",
};

export default function EspaceSecretaireLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard requiredRole="SECRETAIRE">
      <DashboardShell space="secretaire">{children}</DashboardShell>
    </RoleGuard>
  );
}