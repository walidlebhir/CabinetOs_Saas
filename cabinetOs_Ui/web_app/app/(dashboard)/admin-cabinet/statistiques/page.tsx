import type { Metadata } from "next";
import { AdminCabinetDashboard } from "@/components/dashboard/admin-dashboard/admin-cabinet-dashboard";

export const metadata: Metadata = {
  title: "Statistiques",
};

export default function StatistiquesPage() {
  return <AdminCabinetDashboard />;
}
