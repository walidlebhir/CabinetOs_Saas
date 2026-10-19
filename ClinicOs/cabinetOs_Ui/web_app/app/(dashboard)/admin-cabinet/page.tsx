import {
  DashboardHeader,
  KpiGrid,
  ActivityTrendChart,
  SpecialtyDonut,
  TopDoctors,
  StatusRings,
  CabinetInsights,
} from "@/components/dashboard/admin-dashboard";
import {
  overviewKpis,
  dailyActivity,
  peakWindow,
  specialtyShares,
  topDoctors,
  appointmentStatuses,
  cabinetInsights,
} from "@/components/dashboard/admin-dashboard/overview-data";
import { DashboardPageContainer } from "@/components/dashboard/dashboard-shell";

export default function AdminCabinetDashboardPage() {
  return (
    <DashboardPageContainer>
      <DashboardHeader />

      <KpiGrid stats={overviewKpis} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
        <ActivityTrendChart data={dailyActivity} peakWindow={peakWindow} />
        <SpecialtyDonut data={specialtyShares} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <TopDoctors doctors={topDoctors} />
        <StatusRings statuses={appointmentStatuses} />
        <CabinetInsights insights={cabinetInsights} />
      </div>
    </DashboardPageContainer>
  );
}
