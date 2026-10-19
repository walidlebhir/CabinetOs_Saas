"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Ban,
  CalendarDays,
  CreditCard,
  Loader2,
  Search,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import {
  getSuperAdminAbonnements,
  getSuperAdminPlans,
} from "@/modules/admin/service/super-admin.api";
import type {
  SuperAdminAbonnement,
  SuperAdminPlan,
} from "@/modules/admin/schema/types";
import {
  abonnementStatusLabel,
  isIllimite,
  type StatutAbonnement,
} from "@/modules/abonnement/schema/types";

type LoadPhase = "loading" | "ready" | "refreshing";

type FilterState = {
  recherche: string;
  planCode: string;
  statut: "" | StatutAbonnement;
};

const emptyFilters: FilterState = {
  recherche: "",
  planCode: "",
  statut: "",
};

const STATUTS: StatutAbonnement[] = [
  "ACTIF",
  "SUSPENDU",
  "ANNULE",
  "EXPIRE",
];

const NOMBRE_FORMAT = new Intl.NumberFormat("fr-FR");
const MONTANT_FORMAT = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 2,
});

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function statutTone(status: StatutAbonnement): string {
  switch (status) {
    case "ACTIF":
      return "border border-emerald-200 bg-emerald-50 text-emerald-700";
    case "SUSPENDU":
      return "border border-amber-200 bg-amber-50 text-amber-700";
    default:
      return "border border-slate-200 bg-slate-50 text-slate-500";
  }
}

function QuotaChip({ label, limite }: { label: string; limite: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-medos-line bg-medos-mist px-2.5 py-1 text-xs text-medos-slate">
      {label} :{" "}
      <span className="font-semibold text-medos-navy">
        {isIllimite(limite) ? "∞" : NOMBRE_FORMAT.format(limite)}
      </span>
    </span>
  );
}

export function SuperAdminSubscriptionsManager() {
  const [plans, setPlans] = useState<SuperAdminPlan[]>([]);
  const [abonnements, setAbonnements] = useState<SuperAdminAbonnement[]>([]);
  const [phase, setPhase] = useState<LoadPhase>("loading");
  const [hasError, setHasError] = useState(false);

  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<FilterState>(emptyFilters);
  const [isSearching, setIsSearching] = useState(false);

  const refresh = useCallback(async (activeFilters: FilterState) => {
    setPhase("refreshing");
    try {
      const data = await getSuperAdminAbonnements({
        recherche: activeFilters.recherche.trim() || undefined,
        planCode: activeFilters.planCode || undefined,
        statut: activeFilters.statut || undefined,
      });
      setAbonnements(data);
      setHasError(false);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Impossible de charger les abonnements.")
      );
      setHasError(true);
    } finally {
      setPhase("ready");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    getSuperAdminPlans()
      .then((data) => {
        if (!cancelled) setPlans(data);
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(
          extractApiErrorMessage(error, "Impossible de charger les plans.")
        );
      });

    getSuperAdminAbonnements()
      .then((data) => {
        if (cancelled) return;
        setAbonnements(data);
        setHasError(false);
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(
          extractApiErrorMessage(error, "Impossible de charger les abonnements.")
        );
        setHasError(true);
      })
      .finally(() => {
        if (!cancelled) setPhase("ready");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSearching(true);
    setAppliedFilters(filters);
    await refresh(filters);
    setIsSearching(false);
  };

  const handleReset = async () => {
    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    await refresh(emptyFilters);
  };

  const isFiltered =
    appliedFilters.recherche.trim().length > 0 ||
    appliedFilters.planCode !== "" ||
    appliedFilters.statut !== "";

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-medos-navy">
            Plans d&apos;abonnement
          </h2>
          <p className="text-xs text-medos-slate">
            Catalogue des offres proposées aux cabinets et nombre d&apos;abonnés
            par plan.
          </p>
        </div>

        {plans.length === 0 ? (
          <div className="h-32 animate-pulse rounded-2xl border border-medos-line bg-white" />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.id}
                className="flex flex-col rounded-2xl border border-medos-line bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-medos-navy">
                      {plan.name}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-medos-teal">
                      {plan.code}
                    </p>
                  </div>
                  {plan.actif ? (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Actif
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500">
                      <Ban className="h-3.5 w-3.5" />
                      Inactif
                    </span>
                  )}
                </div>

                {plan.description && (
                  <p className="mt-3 text-sm leading-relaxed text-medos-slate">
                    {plan.description}
                  </p>
                )}

                <div className="mt-4 flex items-end gap-4">
                  <div>
                    <p className="text-2xl font-bold tracking-tight text-medos-navy">
                      {MONTANT_FORMAT.format(plan.prixMensuel)}
                      <span className="ml-1 text-sm font-medium text-medos-slate">
                        MAD
                      </span>
                    </p>
                    <p className="text-xs text-medos-slate">par mois</p>
                  </div>
                  <div className="pb-1">
                    <p className="text-sm font-semibold text-medos-ink">
                      {MONTANT_FORMAT.format(plan.prixAnnuel)} MAD
                    </p>
                    <p className="text-xs text-medos-slate">par an</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <QuotaChip label="Secrétaires" limite={plan.maxSecretaires} />
                  <QuotaChip label="Patients" limite={plan.maxPatients} />
                  <QuotaChip label="RDV/mois" limite={plan.maxRdvMensuels} />
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-medos-line/60 pt-4">
                  <div>
                    <p className="text-sm font-bold text-medos-navy">
                      {NOMBRE_FORMAT.format(plan.nombreAbonnementsActifs)} actif
                      {plan.nombreAbonnementsActifs > 1 ? "s" : ""}
                    </p>
                    <p className="text-xs text-medos-slate">
                      {NOMBRE_FORMAT.format(plan.nombreAbonnements)} au total
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setFilters({ ...emptyFilters, planCode: plan.code });
                      setAppliedFilters({ ...emptyFilters, planCode: plan.code });
                      setPhase("refreshing");
                      void refresh({
                        ...emptyFilters,
                        planCode: plan.code,
                      });
                    }}
                    disabled={phase === "refreshing"}
                  >
                    Voir les abonnés
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-medos-navy">Abonnements</h2>
          <p className="text-xs text-medos-slate">
            Tous les abonnements souscrits par les cabinets de la plateforme.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="rounded-2xl border border-medos-line bg-white p-4 shadow-sm"
        >
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <div>
              <label
                htmlFor="sa-a-recherche"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
              >
                Cabinet
              </label>
              <Input
                id="sa-a-recherche"
                type="text"
                placeholder="Nom du cabinet…"
                maxLength={100}
                value={filters.recherche}
                onChange={(event) =>
                  setFilters({ ...filters, recherche: event.target.value })
                }
              />
            </div>
            <div>
              <label
                htmlFor="sa-a-plan"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
              >
                Plan
              </label>
              <select
                id="sa-a-plan"
                value={filters.planCode}
                onChange={(event) =>
                  setFilters({ ...filters, planCode: event.target.value })
                }
                className="h-10 w-full rounded-lg border border-medos-line bg-white px-3 text-sm text-medos-ink outline-none focus:border-medos-teal"
              >
                <option value="">Tous les plans</option>
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.code}>
                    {plan.name} ({plan.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="sa-a-statut"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
              >
                Statut
              </label>
              <select
                id="sa-a-statut"
                value={filters.statut}
                onChange={(event) =>
                  setFilters({
                    ...filters,
                    statut: event.target.value as FilterState["statut"],
                  })
                }
                className="h-10 w-full rounded-lg border border-medos-line bg-white px-3 text-sm text-medos-ink outline-none focus:border-medos-teal"
              >
                <option value="">Tous les statuts</option>
                {STATUTS.map((statut) => (
                  <option key={statut} value={statut}>
                    {abonnementStatusLabel(statut)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={isSearching}>
              {isSearching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Rechercher
            </Button>
            {isFiltered && (
              <Button
                type="button"
                variant="secondary"
                onClick={handleReset}
                disabled={isSearching || phase === "refreshing"}
              >
                <X className="h-4 w-4" />
                Réinitialiser
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              className="ml-auto"
              onClick={() => void refresh(appliedFilters)}
              disabled={phase === "refreshing"}
            >
              Actualiser
            </Button>
          </div>
        </form>

        {hasError && abonnements.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-medos-line bg-white px-6 py-12 text-center">
            <p className="text-sm font-medium text-medos-navy">
              Impossible de charger les abonnements.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => void refresh(appliedFilters)}
              disabled={phase === "refreshing"}
            >
              Réessayer
            </Button>
          </div>
        ) : phase === "loading" ? (
          <div className="h-64 animate-pulse rounded-2xl border border-medos-line bg-white" />
        ) : abonnements.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
              <CreditCard className="h-5 w-5 text-medos-teal" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-medos-navy">
              {isFiltered
                ? "Aucun abonnement pour ces filtres"
                : "Aucun abonnement enregistré"}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-medos-slate">
              {isFiltered
                ? "Élargissez ou réinitialisez les critères de recherche."
                : "Les abonnements souscrits par les cabinets apparaîtront ici."}
            </p>
          </div>
        ) : (
          <section className="rounded-2xl border border-medos-line bg-white shadow-sm">
            <header className="flex items-center justify-between border-b border-medos-line px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-medos-navy">
                  {isFiltered
                    ? "Résultats de la recherche"
                    : "Tous les abonnements"}
                </h3>
                <p className="text-xs text-medos-slate">
                  {abonnements.length} abonnement
                  {abonnements.length > 1 ? "s" : ""}
                </p>
              </div>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead>
                  <tr className="border-b border-medos-line bg-medos-mist/60 text-xs uppercase tracking-wide text-medos-slate">
                    <th className="px-5 py-3 font-semibold">Cabinet</th>
                    <th className="px-5 py-3 font-semibold">Plan</th>
                    <th className="px-5 py-3 font-semibold">Montant</th>
                    <th className="px-5 py-3 font-semibold">Paiements</th>
                    <th className="px-5 py-3 font-semibold">Début</th>
                    <th className="px-5 py-3 font-semibold">Fin</th>
                    <th className="px-5 py-3 font-semibold">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {abonnements.map((abonnement) => (
                    <tr
                      key={abonnement.id}
                      className="border-b border-medos-line/60 last:border-0 transition-colors hover:bg-medos-frost/50"
                    >
                      <td className="px-5 py-3.5">
                        {abonnement.cabinetId ? (
                          <Link
                            href={`/super-admin/cabinets/${abonnement.cabinetId}`}
                            className="font-semibold text-medos-navy hover:text-medos-teal hover:underline"
                          >
                            {abonnement.cabinetNom ?? "—"}
                          </Link>
                        ) : (
                          <span className="text-medos-ink">
                            {abonnement.cabinetNom ?? "—"}
                          </span>
                        )}
                        <p className="mt-0.5 text-xs text-medos-slate">
                          {abonnement.cabinetVille ?? "—"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="flex items-center gap-1.5 text-sm text-medos-ink">
                          <CreditCard className="h-3.5 w-3.5 text-medos-teal" />
                          {abonnement.planNom ?? "—"}
                        </span>
                        <p className="mt-0.5 text-xs text-medos-slate">
                          {abonnement.planCode ?? "—"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-medos-ink">
                        {abonnement.montant != null
                          ? `${MONTANT_FORMAT.format(abonnement.montant)} ${abonnement.devise ?? "MAD"}`
                          : "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-medos-slate">
                          <Wallet className="h-3.5 w-3.5" />
                          {abonnement.nombrePaiements}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-medos-slate">
                        <span className="flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                          {formatDate(abonnement.dateDebut)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-medos-slate">
                        {formatDate(abonnement.dateFin)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statutTone(abonnement.status)}`}
                        >
                          {abonnementStatusLabel(abonnement.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </section>
    </div>
  );
}
