import type { Metadata } from "next";
import { ApplicationPaiement } from "@/components/admin/application-paiement";

export const metadata: Metadata = {
  title: "Paiement de l'application",
};

export default function PaiementCabinetPage() {
  return <ApplicationPaiement />;
}