import { ArrowUpRight, CalendarDays, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardPageHeader } from "@/components/dashboard/page-header";

export function DashboardHeader() {
  return (
    <DashboardPageHeader
      eyebrow="Gestion du cabinet"
      title="Tableau de bord"
      description="Une vue claire de l’activité, des rendez-vous et de l’équipe de votre cabinet."
      icon={LayoutDashboard}
      actions={
        <>
          <Button href="/admin-cabinet/planning" variant="secondary" size="sm">
            <CalendarDays className="h-4 w-4" aria-hidden />
            Planning
          </Button>
          <Button href="/admin-cabinet/rendez-vous" size="sm">
            Rendez-vous
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Button>
        </>
      }
    />
  );
}
