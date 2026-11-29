import { ShieldCheck } from "lucide-react";
import { DashboardPageContainer } from "@/components/dashboard/dashboard-shell";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PlatformOverview } from "@/components/dashboard/super-admin";

export default function SuperAdminDashboardPage() {
  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        eyebrow="Console plateforme"
        title="Vue d’ensemble"
        description="Suivi des cabinets, des comptes et de l’activité de la plateforme MedOS."
        icon={ShieldCheck}
      />
      <PlatformOverview />
    </DashboardPageContainer>
  );
}
