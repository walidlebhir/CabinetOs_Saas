"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Ban,
  Briefcase,
  Building2,
  CheckCircle2,
  Mail,
  MapPin,
  RefreshCw,
  Stethoscope,
  UserCog,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { useSelectedCabinet } from "@/components/admin/use-selected-cabinet";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import {
  getCabinetStaffInfos,
  getCabinetStaffUsers,
} from "@/modules/admin/service/super-admin.api";
import {
  roleLabel,
  type CabinetInfo,
  type CabinetStaffUser,
  type UserRole,
} from "@/modules/admin/schema/types";
import {
  PlatformStatsGrid,
  type PlatformStat,
} from "@/components/dashboard/super-admin";

/**
 * "idle" couvre le chargement initial et l'absence de cabinet selectionne ;
 * "ready" et "error" signalent que le premier chargement est termine.
 * Un rafraichissement ulterieur passe par isRefreshing, pour ne pas faire
 * disparaitre le contenu deja affiche.
 */
type LoadPhase = "idle" | "ready" | "error";

const NOMBRE_FORMAT = new Intl.NumberFormat("fr-FR");

const PROFIL_ICONS: Record<string, typeof Stethoscope> = {
  MEDECIN: Stethoscope,
  SECRETAIRE: UserCog,
  ADMIN: Briefcase,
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

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-medos-slate">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm text-medos-ink">{value ?? "—"}</dd>
    </div>
  );
}

/**
 * Resume du cabinet selectionne et de ses comptes, affiche en tete du
 * dashboard admin.
 *
 * Le cabinet courant provient du stockage navigateur : c'est un confort
 * d'affichage uniquement. Le backend verifie a chaque appel que l'appelant
 * est bien l'administrateur du cabinet demande.
 */
export function CabinetOverview() {
  const selectedCabinet = useSelectedCabinet();
  const cabinetId = selectedCabinet?.id ?? null;

  const [infos, setInfos] = useState<CabinetInfo | null>(null);
  const [personnel, setPersonnel] = useState<CabinetStaffUser[]>([]);
  const [phase, setPhase] = useState<LoadPhase>("idle");
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    // pas de cabinet selectionne : l'etat "idle" affiche deja l'invite
    if (!cabinetId) return;

    let annule = false;

    // Les deux requetes partent en parallele : elles portent sur le meme
    // cabinet et l'une conditionne l'affichage de l'autre.
    Promise.all([
      getCabinetStaffInfos(cabinetId),
      getCabinetStaffUsers(cabinetId),
    ])
      .then(([infosCabinet, liste]) => {
        if (annule) return;
        setInfos(infosCabinet);
        setPersonnel(liste);
        setPhase("ready");
      })
      .catch((error: unknown) => {
        if (annule) return;
        setPhase("error");
        toast.error(
          extractApiErrorMessage(
            error,
            "Impossible de charger les informations du cabinet."
          )
        );
      });

    return () => {
      annule = true;
    };
  }, [cabinetId]);

  const charger = useCallback(async () => {
    if (!cabinetId) return;

    setIsRefreshing(true);
    try {
      const [infosCabinet, liste] = await Promise.all([
        getCabinetStaffInfos(cabinetId),
        getCabinetStaffUsers(cabinetId),
      ]);
      setInfos(infosCabinet);
      setPersonnel(liste);
      setPhase("ready");
    } catch (error) {
      setPhase("error");
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible de charger les informations du cabinet."
        )
      );
    } finally {
      setIsRefreshing(false);
    }
  }, [cabinetId]);

  const medecins = useMemo(
    () => personnel.filter((staff) => staff.role === "MEDECIN"),
    [personnel]
  );
  const secretaires = useMemo(
    () => personnel.filter((staff) => staff.role === "SECRETAIRE"),
    [personnel]
  );
  const comptesActifs = useMemo(
    () => personnel.filter((staff) => staff.isActive !== false),
    [personnel]
  );

  if (!cabinetId) {
    return (
      <section className="rounded-2xl border border-dashed border-medos-line bg-white px-6 py-10 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
          <Building2 className="h-5 w-5 text-medos-teal" />
        </span>
        <h2 className="mt-4 text-lg font-bold text-medos-navy">
          Aucun cabinet sélectionné
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-medos-slate">
          Choisissez un cabinet pour afficher ses informations et les comptes qui
          y sont rattachés.
        </p>
      </section>
    );
  }

  if (phase === "idle") {
    return (
      <div className="space-y-4">
        <div className="h-40 animate-pulse rounded-2xl border border-medos-line bg-white" />
        <div className="h-64 animate-pulse rounded-2xl border border-medos-line bg-white" />
      </div>
    );
  }

  if (phase === "error") {
    return (
      <section className="rounded-2xl border border-dashed border-medos-line bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-medos-navy">
          Impossible de charger les informations du cabinet.
        </p>
        <Button
          variant="secondary"
          size="sm"
          className="mt-4"
          onClick={() => void charger()}
          disabled={isRefreshing}
        >
          <RefreshCw className="h-4 w-4" />
          Réessayer
        </Button>
      </section>
    );
  }

  const nomAffiche = infos?.nom ?? selectedCabinet?.nom ?? "Cabinet";
  const actif = infos?.status === "ACTIF";
  const inactifs = personnel.length - comptesActifs.length;

  const cartes: PlatformStat[] = [
    {
      id: "comptes",
      title: "Comptes",
      value: NOMBRE_FORMAT.format(personnel.length),
      description: "Comptes rattachés au cabinet",
      icon: Briefcase,
    },
    {
      id: "medecins",
      title: "Médecins",
      value: NOMBRE_FORMAT.format(medecins.length),
      description: "Profils médecin du cabinet",
      icon: Stethoscope,
    },
    {
      id: "secretaires",
      title: "Secrétaires",
      value: NOMBRE_FORMAT.format(secretaires.length),
      description: "Profils secrétaire du cabinet",
      icon: UserCog,
    },
    {
      id: "actifs",
      title: "Comptes actifs",
      value: NOMBRE_FORMAT.format(comptesActifs.length),
      description: "Comptes pouvant se connecter",
      icon: CheckCircle2,
      hint: inactifs > 0 ? `${inactifs} inactifs` : undefined,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-medos-line bg-white shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-medos-line px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-medos-frost text-medos-teal">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-medos-navy">
                {nomAffiche}
              </h2>
              <p className="text-xs text-medos-slate">
                Informations du cabinet
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {actif ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                <BadgeCheck className="h-3.5 w-3.5" />
                Actif
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                <Ban className="h-3.5 w-3.5" />
                {infos?.status ?? "Inactif"}
              </span>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void charger()}
              disabled={isRefreshing}
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              Actualiser
            </Button>
          </div>
        </header>

        <dl className="grid gap-5 px-5 py-5 sm:grid-cols-2 xl:grid-cols-4">
          <InfoRow label="Spécialité" value={infos?.specialite ?? "—"} />
          <InfoRow label="Ville" value={infos?.ville ?? "—"} />
          <InfoRow
            label="Adresse"
            value={
              infos?.localisation ? (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-medos-teal" />
                  {infos.localisation}
                </span>
              ) : (
                "—"
              )
            }
          />
          <InfoRow
            label="Email administrateur"
            value={
              infos?.email ? (
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-medos-teal" />
                  {infos.email}
                </span>
              ) : (
                "—"
              )
            }
          />
        </dl>
      </section>

      <PlatformStatsGrid stats={cartes} />

      <section className="rounded-2xl border border-medos-line bg-white shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-medos-line px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-medos-navy">
              Comptes du cabinet
            </h2>
            <p className="text-xs text-medos-slate">
              Administrateur, médecins et secrétaires rattachés à ce cabinet.
            </p>
          </div>
          <p className="text-xs text-medos-slate">
            {NOMBRE_FORMAT.format(personnel.length)} compte
            {personnel.length > 1 ? "s" : ""}
          </p>
        </header>

        {personnel.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
              <Briefcase className="h-5 w-5 text-medos-teal" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-medos-navy">
              Aucun compte rattaché
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-medos-slate">
              Les comptes apparaîtront ici dès qu&apos;un médecin ou une secrétaire
              sera affecté au cabinet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-medos-line bg-medos-mist/60 text-xs uppercase tracking-wide text-medos-slate">
                  <th className="px-5 py-3 font-semibold">Utilisateur</th>
                  <th className="px-5 py-3 font-semibold">Rôle</th>
                  <th className="px-5 py-3 font-semibold">Spécialité</th>
                  <th className="px-5 py-3 font-semibold">Téléphone</th>
                  <th className="px-5 py-3 font-semibold">Inscription</th>
                  <th className="px-5 py-3 font-semibold">État</th>
                </tr>
              </thead>
              <tbody>
                {personnel.map((staff) => {
                  const Icon =
                    PROFIL_ICONS[staff.profilType ?? ""] ?? Briefcase;
                  return (
                    <tr
                      key={staff.id}
                      className="border-b border-medos-line/60 last:border-0 transition-colors hover:bg-medos-frost/50"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={staff.photoUrl}
                            alt={staff.name ?? staff.email ?? "Personnel"}
                            fallback={(staff.name ?? staff.email ?? "?").charAt(0).toUpperCase()}
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-medos-navy">
                              {staff.name ?? "—"}
                            </p>
                            <p className="truncate text-xs text-medos-slate">
                              {staff.email ?? "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-sm text-medos-ink">
                          <Icon className="h-3.5 w-3.5 text-medos-teal" />
                          {roleLabel(staff.role as UserRole)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-medos-slate">
                        {staff.specialite ?? "—"}
                      </td>
                      <td className="px-5 py-3.5 text-medos-slate">
                        {staff.telephone ?? "—"}
                      </td>
                      <td className="px-5 py-3.5 text-medos-slate">
                        {formatDate(staff.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        {staff.isActive === false ? (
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
        )}
      </section>
    </div>
  );
}
