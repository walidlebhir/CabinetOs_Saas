import type { Metadata } from "next";
import { DossiersManager } from "@/components/dossiers/dossiers-manager";

export const metadata: Metadata = {
  title: "Dossiers médicaux",
};

export default function DossiersPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-medos-teal">
          Cabinet
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-medos-navy sm:text-3xl">
          Dossiers médicaux
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-medos-slate">
          Consultez et gérez les dossiers médicaux des patients du cabinet :
          diagnostics, observations et traitements.
        </p>
      </div>

      <DossiersManager mode="admin" />
    </div>
  );
}