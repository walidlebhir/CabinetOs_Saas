import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/auth/role-guard";

export const metadata: Metadata = {
  title: "Espace Patient",
};

export default function EspacePatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard requiredRole="PATIENT">
      <DashboardShell space="patient">{children}</DashboardShell>
    </RoleGuard>
  );
}