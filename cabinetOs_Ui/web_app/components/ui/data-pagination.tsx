"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PageResponse } from "@/modules/admin/schema/types";

const NOMBRE_FORMAT = new Intl.NumberFormat("fr-FR");

const OPTIONS_TAILLE = [10, 20, 50, 100] as const;

type PaginationProps = {
  page: PageResponse<unknown>;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  disabled?: boolean;
  libelle?: string;
};

/**
 * Pagination pilotee par le serveur.
 *
 * Le composant ne connait que l'enveloppe retournee par l'API : il ne
 * recalcule jamais le nombre de pages, qui doit rester celui annonce par le
 * backend pour rester coherent avec le COUNT qu'il a reellement execute.
 */
export function DataPagination({
  page,
  onPageChange,
  onPageSizeChange,
  disabled = false,
  libelle = "éléments",
}: PaginationProps) {
  const { page: current, size, total, totalPages } = page;

  if (total === 0) return null;

  const premier = current * size + 1;
  const dernier = Math.min((current + 1) * size, total);

  // Fenetre de pages autour de la page courante, avec ellipses.
  const pages: (number | "gap")[] = [];
  const fenetre = 1;
  for (let index = 0; index < totalPages; index += 1) {
    const proche =
      index === 0 ||
      index === totalPages - 1 ||
      Math.abs(index - current) <= fenetre;
    if (proche) {
      pages.push(index);
    } else if (pages[pages.length - 1] !== "gap") {
      pages.push("gap");
    }
  }

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-medos-line px-5 py-3"
    >
      <p className="text-xs text-medos-slate">
        <span className="font-semibold text-medos-navy">
          {NOMBRE_FORMAT.format(premier)}–{NOMBRE_FORMAT.format(dernier)}
        </span>{" "}
        sur {NOMBRE_FORMAT.format(total)} {libelle}
      </p>

      <div className="flex items-center gap-3">
        {onPageSizeChange && (
          <label className="flex items-center gap-1.5 text-xs text-medos-slate">
            <span className="sr-only sm:not-sr-only">Lignes</span>
            <select
              value={size}
              disabled={disabled}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
              className="h-8 rounded-lg border border-medos-line bg-white px-2 text-xs text-medos-ink outline-none focus:border-medos-teal disabled:opacity-50"
            >
              {OPTIONS_TAILLE.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="flex items-center gap-1">
          <Button
            variant="secondary"
            size="icon"
            className="h-8 w-8"
            aria-label="Page précédente"
            disabled={disabled || current === 0}
            onClick={() => onPageChange(current - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {pages.map((item, index) =>
            item === "gap" ? (
              <span
                key={`gap-${index}`}
                className="px-1 text-xs text-medos-slate"
                aria-hidden
              >
                …
              </span>
            ) : (
              <Button
                key={item}
                variant={item === current ? "primary" : "secondary"}
                size="icon"
                className="h-8 w-8 text-xs"
                aria-label={`Page ${item + 1}`}
                aria-current={item === current ? "page" : undefined}
                disabled={disabled}
                onClick={() => onPageChange(item)}
              >
                {item + 1}
              </Button>
            )
          )}

          <Button
            variant="secondary"
            size="icon"
            className="h-8 w-8"
            aria-label="Page suivante"
            disabled={disabled || current >= totalPages - 1}
            onClick={() => onPageChange(current + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
