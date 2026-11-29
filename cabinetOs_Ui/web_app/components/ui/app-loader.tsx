import { cn } from "@/lib/utils";

// Loader réutilisable de l'application :
// - fullScreen : écran complet (ouverture de l'application après authentification)
// - variante par défaut : zone de contenu (navigation d'une page à une autre)
export function AppLoader({
  fullScreen = false,
  label = "Chargement…",
  className,
}: {
  fullScreen?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-4",
        fullScreen ? "min-h-screen bg-medos-mist" : "min-h-[60vh]",
        className
      )}
    >
      <span className="h-11 w-11 animate-spin rounded-full border-[3px] border-medos-line border-t-medos-teal" />
      <p className="text-sm font-medium text-medos-slate">{label}</p>
    </div>
  );
}
