"use client";

import { usePathname } from "next/navigation";
import { Activity } from "lucide-react";

// Animation de changement de page (application en client-side rendering) :
// un voile de chargement apparaît à chaque nouvelle route puis disparaît en fondu
// (animation CSS pure — key={pathname} relance l'animation à chaque navigation).
// pointer-events-none : la page reste interactive derrière le voile.
export function PageTransitionLoader() {
  const pathname = usePathname();

  return (
    <div
      key={pathname}
      aria-hidden
      className="medos-page-loader pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-medos-mist/95 backdrop-blur-sm"
    >
      <div className="flex flex-col items-center gap-5">
        {/* Anneau rotatif + icône médicale pulsée */}
        <span className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-medos-line border-t-medos-teal" />
          <Activity className="h-7 w-7 animate-pulse text-medos-teal" />
        </span>

        <div className="flex flex-col items-center gap-2">
          <p className="text-sm font-bold tracking-[0.3em] text-medos-navy">
            MedOS
          </p>
          {/* Barre de progression animée */}
          <span className="block h-1 w-44 overflow-hidden rounded-full bg-medos-line">
            <span className="medos-page-loader-bar block h-full w-full rounded-full bg-gradient-to-r from-medos-teal to-medos-cyan" />
          </span>
          <p className="text-xs font-medium text-medos-slate">
            Chargement de la page…
          </p>
        </div>
      </div>
    </div>
  );
}
