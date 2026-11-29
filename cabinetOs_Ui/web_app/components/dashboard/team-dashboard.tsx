"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  CalendarRange,
  Database,
  FolderOpen,
  RefreshCw,
  Stethoscope,
  UserCog,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ActivityTrendChart } from "@/components/dashboard/admin-dashboard/activity-trend-chart";
import { KpiGrid } from "@/components/dashboard/admin-dashboard/kpi-card";
import type { KpiStat } from "@/components/dashboard/admin-dashboard/overview-data";
import { DashboardPageContainer } from "@/components/dashboard/dashboard-shell";
import { DashboardInfoStrip } from "@/components/dashboard/info-strip";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import {
  DashboardErrorState,
  DashboardLoadingState,
} from "@/components/dashboard/state-blocks";
import { Button } from "@/components/ui/button";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import { getStatistiqueCabinet } from "@/modules/statistique/service/statistique.api";

type TeamRole = "medecin" | "secretaire";

type TeamConfig = {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  primaryHref: string;
  primaryLabel: string;
  quickLinks: { label: string; description: string; href: string; icon: LucideIcon }[];
};

const CONFIG: Record<TeamRole, TeamConfig> = {
  medecin: {
    eyebrow: "Espace médecin",
    title: "Bonjour, Docteur",
    description:
      "Votre activité du jour et les indicateurs de votre cabinet, mis à jour depuis le backend.",
    icon: Stethoscope,
    primaryHref: "/espace-medecin/rendez-vous",
    primaryLabel: "Mes rendez-vous",
    quickLinks: [
      {
        label: "Mon planning",
        description: "Consulter les créneaux de la semaine",
        href: "/espace-medecin/planning",
        icon: CalendarRange,
      },
      {
        label: "Patients",
        description: "Retrouver les dossiers suivis",
        href: "/espace-medecin/patients",
        icon: UsersRound,
      },
      {
        label: "Dossiers médicaux",
        description: "Accéder aux observations cliniques",
        href: "/espace-medecin/dossiers",
        icon: FolderOpen,
      },
    ],
  },
  secretaire: {
    eyebrow: "Espace secrétariat",
    title: "Bonjour",
    description:
      "Suivez l’agenda du cabinet et l’activité de l’équipe en temps réel.",
    icon: UserCog,
    primaryHref: "/espace-secretaire/rendez-vous",
    primaryLabel: "Gérer les rendez-vous",
    quickLinks: [
      {
        label: "Agenda du cabinet",
        description: "Organiser les consultations",
        href: "/espace-secretaire/rendez-vous",
        icon: CalendarDays,
      },
      {
        label: "Patients",
        description: "Gérer le fichier patients",
        href: "/espace-secretaire/patients",
        icon: UsersRound,
      },
      {
        label: "Médecins",
        description: "Voir l’équipe et les spécialités",
        href: "/espace-secretaire/medecins",
        icon: Stethoscope,
      },
    ],
  },
};

const noopSubscribe = () => () => {};

/** Date lisible cote client uniquement, sans risquer un ecart d'hydratation. */
function useDateLabel(): string | undefined {
  return useSyncExternalStore(
    noopSubscribe,
    () =>
      new Date().toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    () => undefined
  );
}

/** Tableau de bord medecin / secretaire alimente par la meme feature statistique. */
export function TeamDashboard({ role }: { role: TeamRole }) {
  const config = CONFIG[role];
  const [donnees, setDonnees] = useState<Awaited<ReturnType<typeof getStatistiqueCabinet>> | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const dateLabel = useDateLabel();

  const charger = useCallback(async () => {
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
      } catch (error) {
        if (actif) setErreur(extractApiErrorMessage(error, "Erreur inattendue"));
      } finally {
        if (actif) setChargement(false);
      }
    }

    void chargerInitial();
    return () => {
      actif = false;
    };
  }, []);

  const kpis = useMemo<KpiStat[]>(() => {
    if (!donnees) return [];
    const aujourdHui = donnees.activiteJournaliere.reduce(
      (acc, point) => ({
        rendezvous: acc.rendezvous + point.rendezvous,
        acceptes: acc.acceptes + point.acceptes,
      }),
      { rendezvous: 0, acceptes: 0 }
    );

    return [
      {
        id: "aujourdhui",
        label: "Rendez-vous aujourd’hui",
        value: aujourdHui.rendezvous.toLocaleString("fr-FR"),
        changeLabel: "sur la journée en cours",
        icon: "appointments",
      },
      {
        id: "acceptes",
        label: "Rendez-vous acceptés",
        value: aujourdHui.acceptes.toLocaleString("fr-FR"),
        changeLabel: `${donnees.rendezvous.tauxAcceptation} % au global`,
        icon: "consultations",
      },
      {
        id: "patients",
        label: "Patients du cabinet",
        value: donnees.personnel.patients.toLocaleString("fr-FR"),
        changeLabel: "patients enregistrés",
        icon: "patients",
      },
      {
        id: "equipe",
        label: role === "medecin" ? "Médecins du cabinet" : "Secrétaires du cabinet",
        value: (role === "medecin"
          ? donnees.personnel.medecins
          : donnees.personnel.secretaires
        ).toLocaleString("fr-FR"),
        changeLabel: "membres de l’équipe",
        icon: role === "medecin" ? "staff" : "secretary",
      },
    ];
  }, [donnees, role]);

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        eyebrow={config.eyebrow}
        title={config.title}
        description={config.description}
        icon={config.icon}
        dateLabel={dateLabel}
        actions={
          <>
            <div className="hidden items-center gap-2 rounded-full border border-medos-line bg-card px-3 py-2 text-xs text-medos-slate shadow-sm md:inline-flex">
              <Database className="h-3.5 w-3.5 text-medos-teal" aria-hidden />
              Données backend
            </div>
            <Button href={config.primaryHref} size="sm">
              {config.primaryLabel}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Button>
          </>
        }
      />

      <DashboardInfoStrip
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void charger()}
            disabled={chargement}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${chargement ? "animate-spin" : ""}`} aria-hidden />
            Actualiser
          </Button>
        }
      >
        Chiffres calculés à partir des rendez-vous et de l’équipe de votre cabinet.
      </DashboardInfoStrip>

      {erreur && (
        <DashboardErrorState
          message={`Impossible de charger les indicateurs : ${erreur}`}
          onRetry={() => void charger()}
        />
      )}

      {chargement && !donnees ? (
        <DashboardLoadingState label="Chargement des indicateurs du cabinet…" />
      ) : donnees ? (
        <>
          <KpiGrid stats={kpis} />
          <ActivityTrendChart
            data={donnees.activiteJournaliere}
            peakWindow={donnees.periodePic}
          />
          <section aria-labelledby="team-quick-links" className="space-y-3">
            <div>
              <h2 id="team-quick-links" className="text-sm font-semibold text-medos-navy">
                Accès rapides
              </h2>
              <p className="mt-0.5 text-xs text-medos-slate">
                Les modules les plus utilisés depuis votre espace.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {config.quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex items-start gap-3 rounded-2xl border border-medos-line bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-medos-teal/35 hover:shadow-md hover:shadow-medos-navy/5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-medos-frost text-medos-teal transition-colors group-hover:bg-medos-teal group-hover:text-white">
                    <link.icon className="h-[18px] w-[18px]" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-medos-navy">
                      {link.label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-medos-slate">
                      {link.description}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-medos-slate/60 transition-colors group-hover:text-medos-teal"
                    aria-hidden
                  />
                </Link>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </DashboardPageContainer>
  );
}
