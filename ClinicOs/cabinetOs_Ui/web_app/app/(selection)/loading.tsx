import { AppLoader } from "@/components/ui/app-loader";

// Chargement de la sélection de cabinet (après authentification)
export default function SelectionLoading() {
  return <AppLoader fullScreen />;
}
