import { AppLoader } from "@/components/ui/app-loader";

// Chargement du tableau de bord (ouverture de l'application après authentification)
export default function DashboardLoading() {
  return <AppLoader fullScreen />;
}
