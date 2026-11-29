import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/auth/role-guard";

export const metadata: Metadata = {
  title: "Console plateforme",
};

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard requiredRole="SUPER_ADMIN">
      <DashboardShell space="super-admin">{children}</DashboardShell>
    </RoleGuard>
  );
}
