import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/auth/role-guard";

export const metadata: Metadata = {
  title: "Tableau de bord Admin",
};

export default function AdminCabinetLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard requiredRole="ADMIN">
      <DashboardShell>{children}</DashboardShell>
    </RoleGuard>
  );
}