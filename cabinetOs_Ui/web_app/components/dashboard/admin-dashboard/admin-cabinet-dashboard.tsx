"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ActivityTrendChart } from "@/components/dashboard/admin-dashboard/activity-trend-chart";
import { CabinetInsights } from "@/components/dashboard/admin-dashboard/cabinet-insights";
import { DashboardHeader } from "@/components/dashboard/admin-dashboard/dashboard-header";
import { KpiGrid } from "@/components/dashboard/admin-dashboard/kpi-card";
import { SpecialtyDonut } from "@/components/dashboard/admin-dashboard/specialty-donut";
import { StatusRings } from "@/components/dashboard/admin-dashboard/status-rings";
import { TopDoctors } from "@/components/dashboard/admin-dashboard/top-doctors";
import type {
  AppointmentStatusShare,
  CabinetInsight,
  KpiStat,
  SpecialtyShare,
  TopDoctor,
} from "@/components/dashboard/admin-dashboard/overview-data";
import { Button } from "@/components/ui/button";
import { DashboardPageContainer } from "@/components/dashboard/dashboard-shell";
import { DashboardInfoStrip } from "@/components/dashboard/info-strip";
import {
  DashboardErrorState,
  DashboardLoadingState,
} from "@/components/dashboard/state-blocks";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import type { StatistiqueCabinet } from "@/modules/statistique/schema/types";
import { getStatistiqueCabinet } from "@/modules/statistique/service/statistique.api";

const SPECIALITE_COULEURS = ["#117A65", "#1E9E6A", "#F1C40F", "#4A90E2", "#8E7CC3"];

function initiales(nom: string): string {
  return nom
    .replace(/^Dr\.\s*/, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function pourcent(valeur: number, total: number): number {
  return total === 0 ? 0 : Math.round((valeur / total) * 100);
}

/**
 * Tableau de bord admin cabinet entierement alimente par la feature
 * "statistique". Aucun identifiant de cabinet n'est envoye : le backend le
 * deduit du compte connecte, ce qui evite de faire confiance au navigateur.
 */
export function AdminCabinetDashboard() {
  const [donnees, setDonnees] = useState<StatistiqueCabinet | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  const rafraichir = useCallback(async () => {
    setChargement(true);
    setErreur(null);
    try {
      setDonnees(await getStatistiqueCabinet());
    } catch (error) {
      setErreur(extractApiErrorMessage(error, "Erreur inattendue"));
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    let actif = true;

    async function chargerInitial() {
      try {
        const resultat = await getStatistiqueCabinet();
        if (!actif) return;
        setDonnees(resultat);
        setErreur(null);
      } catch (error) {
        if (actif) {
          setErreur(extractApiErrorMessage(error, "Erreur inattendue"));
        }
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    void chargerInitial();
    return () => {
      actif = false;
    };
  }, []);

  const kpis = useMemo<KpiStat[]>(() => {
    if (!donnees) return [];
    const { rendezvous, personnel } = donnees;
    return [
      {
        id: "rendezvous",
        label: "Rendez-vous",
        value: rendezvous.total.toLocaleString("fr-FR"),
        changeLabel: "enregistrés",
        icon: "appointments",
      },
      {
        id: "acceptes",
        label: "Rendez-vous acceptés",
        value: rendezvous.acceptes.toLocaleString("fr-FR"),
        changeLabel: `${rendezvous.tauxAcceptation} % du total`,
        icon: "consultations",
      },
      {
        id: "medecins",
        label: "Médecins",
        value: personnel.medecins.toLocaleString("fr-FR"),
        changeLabel: "dans le cabinet",
        icon: "staff",
      },
      {
        id: "secretaires",
        label: "Secrétaires",
        value: personnel.secretaires.toLocaleString("fr-FR"),
        changeLabel: "dans le cabinet",
        icon: "secretary",
      },
    ];
  }, [donnees]);

  const statuts = useMemo<AppointmentStatusShare[]>(() => {
    if (!donnees) return [];
    const { rendezvous } = donnees;
    return [
      {
        id: "honored",
        label: "Acceptés",
        percent: pourcent(rendezvous.acceptes, rendezvous.total),
        color: "#1E9E6A",
      },
      {
        id: "late",
        label: "En attente / absents",
        percent: pourcent(rendezvous.enAttente + rendezvous.absents, rendezvous.total),
        color: "#F1C40F",
      },
      {
        id: "cancelled",
        label: "Annulés",
        percent: pourcent(rendezvous.annules, rendezvous.total),
        color: "#D64545",
      },
    ];
  }, [donnees]);

  const specialites = useMemo<SpecialtyShare[]>(() => {
    if (!donnees) return [];
    return donnees.repartitionSpecialites.map((specialite, index) => ({
      label: specialite.label,
      count: specialite.count,
      percent: Math.round(specialite.percent),
      color: SPECIALITE_COULEURS[index % SPECIALITE_COULEURS.length],
    }));
  }, [donnees]);

  const medecins = useMemo<TopDoctor[]>(() => {
    if (!donnees) return [];
    return donnees.topMedecins.map((medecin) => ({
      id: medecin.id ?? medecin.name,
      name: medecin.name,
      specialty: medecin.specialite,
      initials: initiales(medecin.name),
      consultations: medecin.consultations,
    }));
  }, [donnees]);

  const reperes = useMemo<CabinetInsight[]>(() => {
    if (!donnees) return [];
    const { rendezvous, periodePic, topMedecins, repartitionSpecialites } = donnees;
    const meilleurMedecin = topMedecins[0];
    const premiereSpecialite = repartitionSpecialites[0];
    return [
      {
        id: "peak",
        label: "Période la plus chargée",
        value: periodePic,
        detail: "Rendez-vous aujourd’hui",
        icon: "peak",
      },
      {
        id: "doctor",
        label: "Médecin le plus sollicité",
        value: meilleurMedecin?.name ?? "—",
        detail: meilleurMedecin
          ? `${meilleurMedecin.consultations} rendez-vous ce mois-ci`
          : "Aucune donnée sur ce mois",
        icon: "doctor",
      },
      {
        id: "motive",
        label: "Spécialité la plus fréquente",
        value: premiereSpecialite?.label ?? "—",
        detail: premiereSpecialite
          ? `${Math.round(premiereSpecialite.percent)} % des rendez-vous du mois`
          : "Aucune donnée sur ce mois",
        icon: "motive",
      },
      {
        id: "average",
        label: "Taux d’acceptation",
        value: `${rendezvous.tauxAcceptation} %`,
        detail: `${rendezvous.acceptes} rendez-vous acceptés`,
        icon: "average",
      },
    ];
  }, [donnees]);

  return (
    <DashboardPageContainer className="medos-dashboard-canvas">
      <DashboardHeader />

      <DashboardInfoStrip
        action={
          <Button variant="secondary" size="sm" onClick={() => void rafraichir()} disabled={chargement}>
            <RefreshCw className={`h-3.5 w-3.5 ${chargement ? "animate-spin" : ""}`} aria-hidden />
            Actualiser
          </Button>
        }
      >
        Statistiques calculées côté backend à partir des rendez-vous de votre cabinet.
      </DashboardInfoStrip>

      {erreur && (
        <DashboardErrorState
          message={`Impossible de charger les statistiques : ${erreur}`}
          onRetry={() => void rafraichir()}
        />
      )}

      {chargement && !donnees ? (
        <DashboardLoadingState label="Chargement des statistiques du cabinet…" />
      ) : donnees ? (
        <div className="space-y-6">
          <KpiGrid stats={kpis} />

          <div className="grid gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
            <ActivityTrendChart data={donnees.activiteJournaliere} peakWindow={donnees.periodePic} />
            <SpecialtyDonut data={specialites} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
            <TopDoctors doctors={medecins} />
            <StatusRings statuses={statuts} />
          </div>

          <CabinetInsights insights={reperes} />
        </div>
      ) : null}
    </DashboardPageContainer>
  );
}
