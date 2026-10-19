"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Ban,
  Briefcase,
  CheckCircle2,
  Loader2,
  Search,
  ShieldCheck,
  Stethoscope,
  UserCog,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DataPagination } from "@/components/ui/data-pagination";
import { Input } from "@/components/ui/input";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import {
  getSuperAdminUsers,
  getSuperAdminUsersStats,
} from "@/modules/admin/service/super-admin.api";
import {
  roleLabel,
  USER_ROLES,
  type PageResponse,
  type SuperAdminUser,
  type SuperAdminUsersStats,
  type UserRole,
} from "@/modules/admin/schema/types";
import {
  PlatformStatsGrid,
  type PlatformStat,
} from "@/components/dashboard/super-admin";

type LoadPhase = "loading" | "ready" | "refreshing";

type FilterState = {
  recherche: string;
  role: "" | UserRole;
  actif: "" | "true" | "false";
};

const emptyFilters: FilterState = {
  recherche: "",
  role: "",
  actif: "",
};

const NOMBRE_FORMAT = new Intl.NumberFormat("fr-FR");

const ROLE_ICONS: Record<UserRole, typeof Users> = {
  SUPER_ADMIN: ShieldCheck,
  ADMIN: Briefcase,
  MEDECIN: Stethoscope,
  SECRETAIRE: UserCog,
  PATIENT: UserRound,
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

function buildStats(stats: SuperAdminUsersStats | null): PlatformStat[] {
  if (!stats) return [];

  const cartes: PlatformStat[] = [
    {
      id: "total",
      title: "Comptes",
      value: NOMBRE_FORMAT.format(stats.total),
      description: "Comptes enregistrés sur la plateforme",
      icon: Users,
    },
    {
      id: "actifs",
      title: "Comptes actifs",
      value: NOMBRE_FORMAT.format(stats.actifs),
      description: "Comptes pouvant se connecter",
      icon: CheckCircle2,
      hint: `${NOMBRE_FORMAT.format(stats.inactifs)} inactifs`,
    },
  ];

  stats.parRole.forEach((entry) => {
    const Icon = ROLE_ICONS[entry.role];
    cartes.push({
      id: `role-${entry.role}`,
      title: roleLabel(entry.role),
      value: NOMBRE_FORMAT.format(entry.nombre),
      description: `Comptes avec le rôle ${roleLabel(entry.role)}`,
      icon: Icon,
    });
  });

  return cartes;
}

export function SuperAdminUsersManager() {
  const [page, setPage] = useState<PageResponse<SuperAdminUser>>({
    content: [],
    page: 0,
    size: 20,
    total: 0,
    totalPages: 0,
  });
  const [stats, setStats] = useState<SuperAdminUsersStats | null>(null);
  const [phase, setPhase] = useState<LoadPhase>("loading");
  const [hasError, setHasError] = useState(false);

  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<FilterState>(emptyFilters);
  const [isSearching, setIsSearching] = useState(false);

  const users = page.content;

  const refresh = useCallback(
    async (activeFilters: FilterState, targetPage: number, size: number) => {
      setPhase("refreshing");
      try {
        const data = await getSuperAdminUsers(
          {
            recherche: activeFilters.recherche.trim() || undefined,
            role: activeFilters.role || undefined,
            actif:
              activeFilters.actif === ""
                ? undefined
                : activeFilters.actif === "true",
          },
          targetPage,
          size
        );
        setPage(data);
        setHasError(false);
      } catch (error) {
        toast.error(
          extractApiErrorMessage(error, "Impossible de charger les comptes.")
        );
        setHasError(true);
      } finally {
        setPhase("ready");
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;

    getSuperAdminUsers({}, 0, 20)
      .then((data) => {
        if (cancelled) return;
        setPage(data);
        setHasError(false);
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(
          extractApiErrorMessage(error, "Impossible de charger les comptes.")
        );
        setHasError(true);
      })
      .finally(() => {
        if (!cancelled) setPhase("ready");
      });

    getSuperAdminUsersStats()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch(() => {
        // les cartes de repartition restent vides, le listing reste fonctionnel
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSearching(true);
    setAppliedFilters(filters);
    // un nouveau critere ramene toujours a la premiere page : la page courante
    // n'a aucun rapport avec le nouveau jeu de resultats
    await refresh(filters, 0, page.size);
    setIsSearching(false);
  };

  const handleReset = async () => {
    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    await refresh(emptyFilters, 0, page.size);
  };

  const handlePageChange = async (targetPage: number) => {
    await refresh(appliedFilters, targetPage, page.size);
  };

  const handlePageSizeChange = async (size: number) => {
    await refresh(appliedFilters, 0, size);
  };

  const isFiltered =
    appliedFilters.recherche.trim().length > 0 ||
    appliedFilters.role !== "" ||
    appliedFilters.actif !== "";

  const cartes = buildStats(stats);

  return (
    <div className="space-y-6">
      {cartes.length > 0 && <PlatformStatsGrid stats={cartes} />}

      <form
        onSubmit={handleSearch}
        className="rounded-2xl border border-medos-line bg-white p-4 shadow-sm"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div>
            <label
              htmlFor="sa-u-recherche"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
            >
              Recherche
            </label>
            <Input
              id="sa-u-recherche"
              type="text"
              placeholder="Nom ou email…"
              maxLength={100}
              value={filters.recherche}
              onChange={(event) =>
                setFilters({ ...filters, recherche: event.target.value })
              }
            />
          </div>
          <div>
            <label
              htmlFor="sa-u-role"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
            >
              Rôle
            </label>
            <select
              id="sa-u-role"
              value={filters.role}
              onChange={(event) =>
                setFilters({
                  ...filters,
                  role: event.target.value as FilterState["role"],
                })
              }
              className="h-10 w-full rounded-lg border border-medos-line bg-white px-3 text-sm text-medos-ink outline-none focus:border-medos-teal"
            >
              <option value="">Tous les rôles</option>
              {USER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {roleLabel(role)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="sa-u-actif"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
            >
              État
            </label>
            <select
              id="sa-u-actif"
              value={filters.actif}
              onChange={(event) =>
                setFilters({
                  ...filters,
                  actif: event.target.value as FilterState["actif"],
                })
              }
              className="h-10 w-full rounded-lg border border-medos-line bg-white px-3 text-sm text-medos-ink outline-none focus:border-medos-teal"
            >
              <option value="">Tous les états</option>
              <option value="true">Actif</option>
              <option value="false">Inactif</option>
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
            onClick={() => void refresh(appliedFilters, page.page, page.size)}
            disabled={phase === "refreshing"}
          >
            Actualiser
          </Button>
        </div>
      </form>

      {hasError && users.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-medos-line bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-medos-navy">
            Impossible de charger les comptes de la plateforme.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => void refresh(appliedFilters, page.page, page.size)}
            disabled={phase === "refreshing"}
          >
            Réessayer
          </Button>
        </div>
      ) : phase === "loading" ? (
        <div className="h-64 animate-pulse rounded-2xl border border-medos-line bg-white" />
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
            <Users className="h-5 w-5 text-medos-teal" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-medos-navy">
            {isFiltered
              ? "Aucun compte pour ces filtres"
              : "Aucun compte enregistré"}
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-medos-slate">
            {isFiltered
              ? "Élargissez ou réinitialisez les critères de recherche."
              : "Les comptes des utilisateurs apparaîtront ici."}
          </p>
        </div>
      ) : (
        <section className="rounded-2xl border border-medos-line bg-white shadow-sm">
          <header className="flex items-center justify-between border-b border-medos-line px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-medos-navy">
                {isFiltered ? "Résultats de la recherche" : "Tous les comptes"}
              </h2>
              <p className="text-xs text-medos-slate">
                {NOMBRE_FORMAT.format(page.total)} compte
                {page.total > 1 ? "s" : ""} au total
              </p>
            </div>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-medos-line bg-medos-mist/60 text-xs uppercase tracking-wide text-medos-slate">
                  <th className="px-5 py-3 font-semibold">Utilisateur</th>
                  <th className="px-5 py-3 font-semibold">Rôle</th>
                  <th className="px-5 py-3 font-semibold">Profil lié</th>
                  <th className="px-5 py-3 font-semibold">Cabinet</th>
                  <th className="px-5 py-3 font-semibold">Inscription</th>
                  <th className="px-5 py-3 font-semibold">État</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const Icon = ROLE_ICONS[user.role];
                  return (
                    <tr
                      key={user.id}
                      className="border-b border-medos-line/60 last:border-0 transition-colors hover:bg-medos-frost/50"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-medos-frost text-xs font-bold text-medos-teal-dark">
                            {(user.name ?? user.email ?? "?").charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-medos-navy">
                              {user.name ?? "—"}
                            </p>
                            <p className="truncate text-xs text-medos-slate">
                              {user.email ?? "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-sm text-medos-ink">
                          <Icon className="h-3.5 w-3.5 text-medos-teal" />
                          {roleLabel(user.role)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-medos-slate">
                        {user.profilType ? (
                          <span className="text-xs">
                            {user.profilType}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="max-w-48 px-5 py-3.5">
                        <span className="block truncate text-medos-ink">
                          {user.cabinetNom ?? "—"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-medos-slate">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        {user.isActive === false ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500">
                            <Ban className="h-3.5 w-3.5" />
                            Inactif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Actif
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <DataPagination
            page={page}
            onPageChange={(target) => void handlePageChange(target)}
            onPageSizeChange={(size) => void handlePageSizeChange(size)}
            disabled={phase === "refreshing"}
            libelle="comptes"
          />
        </section>
      )}
    </div>
  );
}
