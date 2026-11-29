import type { Metadata } from "next";
import { PatientDossiers } from "@/components/patient/patient-dossiers";

export const metadata: Metadata = { title: "Mes dossiers médicaux" };

export default function PatientDossiersPage() {
  return <PatientDossiers />;
}
