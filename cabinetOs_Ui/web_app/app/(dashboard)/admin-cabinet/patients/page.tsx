import type { Metadata } from "next";
import { PatientsManager } from "@/components/admin/patients-manager";

export const metadata: Metadata = {
  title: "Patients",
};

export default function PatientsPage() {
  return <PatientsManager />;
}
