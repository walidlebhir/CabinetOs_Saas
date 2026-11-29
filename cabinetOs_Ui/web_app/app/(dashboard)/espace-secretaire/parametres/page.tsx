import type { Metadata } from "next";
import { SpaceParametresTabs } from "@/components/settings/space-parametres-tabs";

export const metadata: Metadata = {
  title: "Paramètres",
};

export default function ParametresSecretairePage() {
  return <SpaceParametresTabs />;
}
