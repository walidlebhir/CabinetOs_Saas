"use client";

import type { Creneau } from "@/modules/rendezvous/schema/types";

function formatHeure(value: string): string {
  return value?.slice(0, 5) ?? "—";
}

// Sélecteur de créneau : boutons des créneaux libres / réservés d'une journée
export function CreneauPicker({
  creneaux,
  selection,
  onSelect,
}: {
  creneaux: Creneau[];
  selection: Creneau | null;
  onSelect: (creneau: Creneau) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {creneaux.map((creneau) => {
        const estSelectionne =
          selection?.heureDebut === creneau.heureDebut &&
          selection?.heureFin === creneau.heureFin;
        return (
          <button
            key={`${creneau.heureDebut}-${creneau.heureFin}`}
            type="button"
            disabled={!creneau.libre}
            onClick={() => onSelect(creneau)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              estSelectionne
                ? "border-medos-teal bg-medos-teal text-white"
                : creneau.libre
                  ? "border-medos-line bg-white text-medos-navy hover:border-medos-teal/50 hover:bg-medos-frost"
                  : "cursor-not-allowed border-medos-line bg-slate-100 text-medos-slate/60 line-through"
            }`}
          >
            {formatHeure(creneau.heureDebut)}
          </button>
        );
      })}
    </div>
  );
}
