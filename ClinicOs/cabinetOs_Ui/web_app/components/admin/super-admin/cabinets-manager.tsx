"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Ban,
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  PlayCircle,
  Search,
  Stethoscope,
  UserCog,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import {
  activerSuperAdminCabinet,
  getSuperAdminCabinets,
  suspendreSuperAdminCabinet,
} from "@/modules/admin/service/super-admin.api";
import {
  statutCabinetLabel,
  type StatutCabinet,
  type SuperAdminCabinet,
} from "@/modules/admin/schema/types";
import { abonnementStatusLabel } from "@/modules/abonnement/schema/types";

type LoadPhase = "loading" | "ready" | "refreshing";

type FilterState = {
  recherche: string;
  ville: string;
  specialite: string;
  statut: "" | StatutCabinet;
};

const emptyFilters: FilterState = {
  recherche: "",
  ville: "",
  specialite: "",
  statut: "",
};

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

function StatutBadge({ status }: { status: StatutCabinet }) {
  const actif = status === "ACTIF";
  return (
    <span
      className={
        actif
          ? "inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
          : "inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500"
      }
    >
      {actif ? (
        <CheckCircle2 className="h-3.5 w-3.5" />
      ) : (
        <Ban className="h-3.5 w-3.5" />
      )}
      {statutCabinetLabel(status)}
    </span>
  );
}

export function SuperAdminCabinetsManager() {
  const [cabinets, setCabinets] = useState<SuperAdminCabinet[]>([]);
  const [phase, setPhase] = useState<LoadPhase>("loading");
  const [hasError, setHasError] = useState(false);

  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<FilterState>(emptyFilters);
  const [isSearching, setIsSearching] = useState(false);

  const [pendingAction, setPendingAction] = useState<{
    cabinet: SuperAdminCabinet;
    action: "activer" | "suspendre";
  } | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const refresh = useCallback(async (activeFilters: FilterState) => {
    setPhase("refreshing");
    try {
      const data = await getSuperAdminCabinets({
        recherche: activeFilters.recherche.trim() || undefined,
        ville: activeFilters.ville.trim() || undefined,
        specialite: activeFilters.specialite.trim() || undefined,
        statut: activeFilters.statut || undefined,
      });
      setCabinets(data);
      setHasError(false);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Impossible de charger les cabinets.")
      );
      setHasError(true);
    } finally {
      setPhase("ready");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    getSuperAdminCabinets()
      .then((data) => {
        if (cancelled) return;
        setCabinets(data);
        setHasError(false);
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(
          extractApiErrorMessage(error, "Impossible de charger les cabinets.")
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

  const handleConfirmAction = async () => {
    if (!pendingAction) return;

    const { cabinet, action } = pendingAction;
    setIsMutating(true);
    try {
      const updated =
        action === "activer"
          ? await activerSuperAdminCabinet(cabinet.id)
          : await suspendreSuperAdminCabinet(cabinet.id);

      setCabinets((previous) =>
        previous.map((item) => (item.id === updated.id ? updated : item))
      );
      toast.success(
        action === "activer"
          ? `Le cabinet « ${cabinet.nom} » est désormais actif.`
          : `Le cabinet « ${cabinet.nom} » a été suspendu.`
      );
      setPendingAction(null);
      void refresh(appliedFilters);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          action === "activer"
            ? "Impossible d'activer ce cabinet."
            : "Impossible de suspendre ce cabinet."
        )
      );
    } finally {
      setIsMutating(false);
    }
  };

  const isFiltered =
    appliedFilters.recherche.trim().length > 0 ||
    appliedFilters.ville.trim().length > 0 ||
    appliedFilters.specialite.trim().length > 0 ||
    appliedFilters.statut !== "";

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSearch}
        className="rounded-2xl border border-medos-line bg-white p-4 shadow-sm"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label
              htmlFor="sa-recherche"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
            >
              Recherche
            </label>
            <Input
              id="sa-recherche"
              type="text"
              placeholder="Nom, ville, spécialité…"
              maxLength={100}
              value={filters.recherche}
              onChange={(event) =>
                setFilters({ ...filters, recherche: event.target.value })
              }
            />
          </div>
          <div>
            <label
              htmlFor="sa-ville"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
            >
              Ville
            </label>
            <Input
              id="sa-ville"
              type="text"
              placeholder="Casablanca"
              maxLength={100}
              value={filters.ville}
              onChange={(event) =>
                setFilters({ ...filters, ville: event.target.value })
              }
            />
          </div>
          <div>
            <label
              htmlFor="sa-specialite"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
            >
              Spécialité
            </label>
            <Input
              id="sa-specialite"
              type="text"
              placeholder="Cardiologie"
              maxLength={100}
              value={filters.specialite}
              onChange={(event) =>
                setFilters({ ...filters, specialite: event.target.value })
              }
            />
          </div>
          <div>
            <label
              htmlFor="sa-statut"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
            >
              Statut
            </label>
            <select
              id="sa-statut"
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
              <option value="ACTIF">Actif</option>
              <option value="INACTIF">Inactif</option>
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

      {hasError && cabinets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-medos-line bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-medos-navy">
            Impossible de charger les cabinets de la plateforme.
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
      ) : cabinets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
            <Building2 className="h-5 w-5 text-medos-teal" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-medos-navy">
            {isFiltered
              ? "Aucun résultat pour ces filtres"
              : "Aucun cabinet inscrit"}
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-medos-slate">
            {isFiltered
              ? "Élargissez ou réinitialisez les critères de recherche."
              : "Les cabinets apparaîtront ici dès leur inscription sur la plateforme."}
          </p>
        </div>
      ) : (
        <section className="rounded-2xl border border-medos-line bg-white shadow-sm">
          <header className="flex items-center justify-between border-b border-medos-line px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-medos-navy">
                {isFiltered ? "Résultats de la recherche" : "Tous les cabinets"}
              </h2>
              <p className="text-xs text-medos-slate">
                {cabinets.length} cabinet{cabinets.length > 1 ? "s" : ""} trouvé
                {cabinets.length > 1 ? "s" : ""}
              </p>
            </div>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-medos-line bg-medos-mist/60 text-xs uppercase tracking-wide text-medos-slate">
                  <th className="px-5 py-3 font-semibold">Cabinet</th>
                  <th className="px-5 py-3 font-semibold">Localisation</th>
                  <th className="px-5 py-3 font-semibold">Administrateur</th>
                  <th className="px-5 py-3 font-semibold">Équipe</th>
                  <th className="px-5 py-3 font-semibold">Abonnement</th>
                  <th className="px-5 py-3 font-semibold">Statut</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {cabinets.map((cabinet) => (
                  <tr
                    key={cabinet.id}
                    className="border-b border-medos-line/60 last:border-0 transition-colors hover:bg-medos-frost/50"
                  >
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/super-admin/cabinets/${cabinet.id}`}
                        className="font-semibold text-medos-navy hover:text-medos-teal hover:underline"
                      >
                        {cabinet.nom}
                      </Link>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-medos-slate">
                        <Stethoscope className="h-3 w-3 shrink-0" />
                        {cabinet.specialite ?? "Spécialité non renseignée"}
                      </p>
                      <p className="mt-0.5 text-xs text-medos-slate">
                        Inscrit le {formatDate(cabinet.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-medos-slate">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {cabinet.ville ?? "—"}
                      </span>
                      <span className="mt-0.5 block max-w-48 truncate text-xs">
                        {cabinet.localisation ?? "—"}
                      </span>
                    </td>
                    <td className="max-w-52 px-5 py-3.5">
                      <p className="truncate text-sm text-medos-ink">
                        {cabinet.adminNom ?? "—"}
                      </p>
                      <p className="truncate text-xs text-medos-slate">
                        {cabinet.adminEmail ?? "—"}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-3 text-xs text-medos-slate">
                        <span className="flex items-center gap-1.5">
                          <Stethoscope className="h-3.5 w-3.5" />
                          {cabinet.nbMedecins}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <UserCog className="h-3.5 w-3.5" />
                          {cabinet.nbSecretaires}
                        </span>
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {cabinet.planCode ? (
                        <>
                          <span className="flex items-center gap-1.5 text-sm font-medium text-medos-ink">
                            <CreditCard className="h-3.5 w-3.5 text-medos-teal" />
                            {cabinet.planCode}
                          </span>
                          {cabinet.abonnementStatus && (
                            <span className="mt-0.5 block text-xs text-medos-slate">
                              {abonnementStatusLabel(cabinet.abonnementStatus)}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-medos-slate">Aucun plan</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatutBadge status={cabinet.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {cabinet.status === "ACTIF" ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              setPendingAction({ cabinet, action: "suspendre" })
                            }
                            disabled={isMutating}
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Suspendre
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() =>
                              setPendingAction({ cabinet, action: "activer" })
                            }
                            disabled={isMutating}
                          >
                            <PlayCircle className="h-3.5 w-3.5" />
                            Activer
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ConfirmDialog
        open={pendingAction !== null}
        onClose={isMutating ? () => {} : () => setPendingAction(null)}
        onConfirm={() => void handleConfirmAction()}
        tone={pendingAction?.action === "suspendre" ? "danger" : "primary"}
        title={
          pendingAction?.action === "suspendre"
            ? "Suspendre ce cabinet ?"
            : "Activer ce cabinet ?"
        }
        description={
          pendingAction ? (
            pendingAction.action === "suspendre" ? (
              <>
                Le cabinet{" "}
                <span className="font-semibold text-medos-navy">
                  {pendingAction.cabinet.nom}
                </span>{" "}
                passera en statut inactif. Son équipe verra ses accès limités.
              </>
            ) : (
              <>
                Le cabinet{" "}
                <span className="font-semibold text-medos-navy">
                  {pendingAction.cabinet.nom}
                </span>{" "}
                retrouvera un accès complet à ses services.
              </>
            )
          ) : undefined
        }
        confirmLabel={
          isMutating
            ? "En cours…"
            : pendingAction?.action === "suspendre"
              ? "Suspendre"
              : "Activer"
        }
        isPending={isMutating}
      />
    </div>
  );
}
