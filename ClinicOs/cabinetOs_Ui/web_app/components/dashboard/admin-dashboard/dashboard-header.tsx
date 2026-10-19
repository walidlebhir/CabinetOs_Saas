"use client";

import { useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const RANGE_OPTIONS = [
  "Aujourd'hui",
  "Hier",
  "7 derniers jours",
  "30 derniers jours",
  "Ce mois-ci",
];

export function DashboardHeader() {
  const [range, setRange] = useState(RANGE_OPTIONS[0]);
  const [open, setOpen] = useState(false);

  const today = new Date().toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-medos-navy sm:text-2xl">
          Aperçu de la performance du cabinet
        </h1>
        <p className="mt-1 text-sm text-medos-slate">
          Suivez l&apos;activité, les revenus et les rendez-vous de votre
          cabinet.
        </p>
      </div>

      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-medos-line bg-white px-3.5 text-sm font-medium text-medos-navy shadow-sm transition-colors hover:border-medos-emerald/40 hover:bg-medos-emerald-soft/60"
        >
          <CalendarDays className="h-4 w-4 text-medos-emerald" />
          <span className="whitespace-nowrap">
            {today} · {range}
          </span>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 text-medos-slate transition-transform",
              open && "rotate-180"
            )}
          />
        </button>

        {open && (
          <>
            <button
              type="button"
              aria-label="Fermer"
              className="fixed inset-0 z-20 cursor-default"
              onClick={() => setOpen(false)}
            />
            <div
              role="listbox"
              className="absolute right-0 top-11 z-30 w-52 overflow-hidden rounded-xl border border-medos-line bg-white py-1 shadow-lg shadow-medos-navy/10"
            >
              {RANGE_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="option"
                  aria-selected={option === range}
                  onClick={() => {
                    setRange(option);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center px-3.5 py-2 text-left text-sm transition-colors hover:bg-medos-frost",
                    option === range
                      ? "font-semibold text-medos-emerald"
                      : "text-medos-ink"
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </header>
  );
}
