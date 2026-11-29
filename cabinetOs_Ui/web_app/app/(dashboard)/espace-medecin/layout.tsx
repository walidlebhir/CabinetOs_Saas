import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/auth/role-guard";

export const metadata: Metadata = {
  title: "Espace Médecin",
};

export default function EspaceMedecinLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard requiredRole="MEDECIN">
      <DashboardShell space="medecin">{children}</DashboardShell>
    </RoleGuard>
  );
}