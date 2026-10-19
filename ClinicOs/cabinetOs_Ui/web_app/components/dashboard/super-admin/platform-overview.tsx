"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  CalendarCheck,
  CalendarDays,
  CreditCard,
  Stethoscope,
  UserCog,
  Users,
  Wallet,
  Ban,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import { getSuperAdminDashboard } from "@/modules/admin/service/super-admin.api";
import type { SuperAdminDashboard } from "@/modules/admin/schema/types";
import { PlatformStatsGrid, type PlatformStat } from "./platform-stat";

type LoadPhase = "loading" | "ready" | "refreshing";

const NOMBRE_FORMAT = new Intl.NumberFormat("fr-FR");

function formatNombre(value: number): string {
  return NOMBRE_FORMAT.format(value);
}

function formatMontant(value: number, devise: string): string {
  return `${NOMBRE_FORMAT.format(Math.round(value))} ${devise}`;
}

function buildStats(data: SuperAdminDashboard): PlatformStat[] {
  return [
    {
      id: "cabinets",
      title: "Cabinets",
      value: formatNombre(data.totalCabinets),
      description: "Cabinets inscrits sur la plateforme",
      icon: Building2,
      hint: `${data.cabinetsActifs} actifs`,
    },
    {
      id: "medecins",
      title: "Médecins",
      value: formatNombre(data.totalMedecins),
      description: "Praticiens référencés sur la plateforme",
      icon: Stethoscope,
    },
    {
      id: "secretaires",
      title: "Secrétaires",
      value: formatNombre(data.totalSecretaires),
      description: "Personnels d'accueil et d'agenda",
      icon: UserCog,
    },
    {
      id: "patients",
      title: "Patients",
      value: formatNombre(data.totalPatients),
      description: "Patients enregistrés sur la plateforme",
      icon: Users,
    },
    {
      id: "rendez-vous",
      title: "Rendez-vous",
      value: formatNombre(data.totalRendezVous),
      description: "Rendez-vous planifiés depuis le lancement",
      icon: CalendarDays,
      hint: `${data.rendezVousCeMois} ce mois-ci`,
    },
    {
      id: "rendez-vous-30j",
      title: "Activité 30 jours",
      value: formatNombre(data.rendezVous30Jours),
      description: "Rendez-vous enregistrés sur les 30 derniers jours",
      icon: CalendarCheck,
    },
    {
      id: "abonnements",
      title: "Abonnements actifs",
      value: formatNombre(data.abonnementsActifs),
      description: "Cabinets sous un plan payant actif",
      icon: CreditCard,
      hint: `${data.abonnementsSuspendus} suspendus`,
    },
    {
      id: "chiffre-affaires",
      title: "Chiffre d'affaires encaissé",
      value: formatMontant(data.chiffreAffairesEncaisse, data.devise),
      description: "Total des paiements marqués comme réglés",
      icon: Wallet,
    },
  ];
}

function RepartitionList({
  title,
  emptyLabel,
  items,
}: {
  title: string;
  emptyLabel: string;
  items: { label: string; value: number; max: number }[];
}) {
  return (
    <section className="rounded-2xl border border-medos-line bg-white shadow-sm">
      <header className="border-b border-medos-line px-5 py-4">
        <h2 className="text-base font-bold text-medos-navy">{title}</h2>
      </header>
      <div className="px-5 py-4">
        {items.length === 0 ? (
          <p className="py-6 text-center text-sm text-medos-slate">{emptyLabel}</p>
        ) : (
          <ul className="space-y-3.5">
            {items.map((item) => (
              <li key={item.label}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-medium text-medos-ink">
                    {item.label}
                  </span>
                  <span className="shrink-0 font-semibold text-medos-navy">
                    {formatNombre(item.value)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-medos-mist">
                  <span
                    className="block h-full rounded-full bg-medos-teal"
                    style={{ width: `${item.max > 0 ? (item.value / item.max) * 100 : 0}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function PlatformOverview() {
  const [data, setData] = useState<SuperAdminDashboard | null>(null);
  const [phase, setPhase] = useState<LoadPhase>("loading");
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getSuperAdminDashboard()
      .then((response) => {
        if (cancelled) return;
        setData(response);
        setHasError(false);
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(
          extractApiErrorMessage(error, "Impossible de charger les statistiques.")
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

  const handleRefresh = async () => {
    setPhase("refreshing");
    try {
      const response = await getSuperAdminDashboard();
      setData(response);
      setHasError(false);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Impossible de charger les statistiques.")
      );
      setHasError(true);
    } finally {
      setPhase("ready");
    }
  };

  if (phase === "loading" && !data) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-2xl border border-medos-line bg-white" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-xl border border-medos-line bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50">
          <Ban className="h-5 w-5 text-rose-500" />
        </span>
        <h3 className="mt-4 text-lg font-bold text-medos-navy">
          Impossible de charger les statistiques
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-medos-slate">
          Vérifiez votre session et réessayez. Si le problème persiste, votre compte
          n&apos;a peut-être pas accès à la plateforme.
        </p>
        <Button
          variant="secondary"
          className="mt-5"
          onClick={() => void handleRefresh()}
          disabled={phase === "refreshing"}
        >
          Réessayer
        </Button>
      </div>
    );
  }

  const maxVille = Math.max(
    ...data.repartitionParVille.map((entry) => entry.nombreCabinets),
    1
  );
  const maxPlan = Math.max(
    ...data.repartitionParPlan.map((entry) => entry.nombreAbonnements),
    1
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-medos-slate">
          {formatNombre(data.totalCabinets)} cabinet
          {data.totalCabinets > 1 ? "s" : ""} sur la plateforme ·{" "}
          <span className="font-semibold text-medos-navy">
            {formatNombre(data.cabinetsActifs)} actif
            {data.cabinetsActifs > 1 ? "s" : ""}
          </span>{" "}
          · {formatNombre(data.cabinetsInactifs)} inactif
          {data.cabinetsInactifs > 1 ? "s" : ""}
        </p>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => void handleRefresh()}
          disabled={phase === "refreshing"}
        >
          Actualiser
        </Button>
      </div>

      {hasError && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Les statistiques affichées peuvent être incomplètes : le dernier
          rafraîchissement a échoué.
        </p>
      )}

      <PlatformStatsGrid stats={buildStats(data)} />

      <div className="grid gap-6 lg:grid-cols-2">
        <RepartitionList
          title="Cabinets par ville"
          emptyLabel="Aucune ville renseignée pour le moment."
          items={data.repartitionParVille.map((entry) => ({
            label: entry.ville,
            value: entry.nombreCabinets,
            max: maxVille,
          }))}
        />
        <RepartitionList
          title="Abonnements par plan"
          emptyLabel="Aucun abonnement payant actif."
          items={data.repartitionParPlan.map((entry) => ({
            label: entry.planNom || entry.planCode,
            value: entry.nombreAbonnements,
            max: maxPlan,
          }))}
        />
      </div>
    </div>
  );
}
