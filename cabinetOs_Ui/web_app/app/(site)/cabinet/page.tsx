import type { Metadata } from "next";
import {
  CalendarCheck,
  Stethoscope,
  FileText,
  Receipt,
  Video,
  BellRing,
  BarChart3,
  Users,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Zap,
  CalendarDays,
  Activity,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import { SectionHeading } from "@/components/layout/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardMockup } from "@/components/mockups/dashboard-mockup";
import { AreaChart, DonutChart } from "@/components/mockups/charts";

export const metadata: Metadata = {
  title: "Pour les cabinets — MedOS",
  description:
    "Découvrez les services MedOS pensés pour les cabinets médicaux : rendez-vous, planning, dossiers patients, facturation et pilotage de l'activité.",
};

const TRUST_POINTS = [
  { icon: CalendarCheck, label: "Rendez-vous centralisés" },
  { icon: ShieldCheck, label: "Données sécurisées" },
  { icon: Zap, label: "Prise en main rapide" },
];

const SERVICES = [
  {
    icon: CalendarCheck,
    title: "Gestion des rendez-vous",
    description:
      "Prise de rendez-vous en ligne, confirmations, reports et annulations centralisés au même endroit.",
  },
  {
    icon: Stethoscope,
    title: "Planning des praticiens",
    description:
      "Agenda par médecin avec disponibilités, vacations et salles configurable en quelques clics.",
  },
  {
    icon: FileText,
    title: "Dossiers médicaux",
    description:
      "Historique complet du patient : consultations, ordonnances, documents et examens regroupés.",
  },
  {
    icon: Receipt,
    title: "Facturation & caisse",
    description:
      "Factures, feuilles de soins et suivi des règlements générés automatiquement après chaque consultation.",
  },
  {
    icon: Video,
    title: "Téléconsultation",
    description:
      "Lancez des visioconférences sécurisées directement depuis l'agenda du praticien.",
  },
  {
    icon: BellRing,
    title: "Rappels automatiques",
    description:
      "SMS et emails envoyés aux patients pour réduire les rendez-vous non honorés.",
  },
  {
    icon: BarChart3,
    title: "Statistiques & pilotage",
    description:
      "Suivez l'activité du cabinet : fréquentation, recettes, taux d'occupation en temps réel.",
  },
  {
    icon: Users,
    title: "Équipe & rôles",
    description:
      "Médecins, secrétaires et assistants avec des droits d'accès adaptés à chaque rôle.",
  },
];

const BENEFITS = [
  "Moins de no-shows grâce aux rappels automatiques",
  "Zéro double saisie entre agenda et dossier patient",
  "Facturation conforme, prête pour les organismes",
  "Données hébergées et chiffrées en toute sécurité",
];

const KPIS = [
  { icon: CalendarCheck, label: "Rendez-vous aujourd'hui", value: "24", trend: "+12%" },
  { icon: Users, label: "Patients actifs", value: "312", trend: "+8%" },
  { icon: Activity, label: "Taux d'occupation", value: "92%", trend: "+5%" },
  { icon: Receipt, label: "Revenus du mois", value: "48 350 DH", trend: "+10%" },
];

const APPOINTMENTS = [
  { time: "09:00", name: "Sara Alaoui", reason: "Consultation générale", status: "Confirmé" },
  { time: "09:30", name: "Yassine El Amrani", reason: "Suivi tension", status: "En attente" },
  { time: "10:15", name: "Nadia Bennis", reason: "Contrôle annuel", status: "Confirmé" },
];

function StatusChip({ status }: { status: string }) {
  return (
    <span
      className={
        status === "Confirmé"
          ? "whitespace-nowrap rounded-full bg-medos-cyan/15 px-2 py-0.5 text-[10px] font-bold text-medos-teal-dark"
          : "whitespace-nowrap rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-500"
      }
    >
      {status}
    </span>
  );
}

export default function CabinetPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-background pb-20 pt-32 sm:pt-40">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="medos-grid absolute inset-0 opacity-60" />
          <div className="medos-aurora pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-medos-cyan/12 blur-[100px]" />
          <div className="medos-aurora-slow pointer-events-none absolute -left-52 top-1/3 h-[420px] w-[420px] rounded-full bg-medos-indigo/12 blur-[100px]" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-12 lg:px-8">
          <div>
            <Reveal>
              <Badge>
                <Sparkles className="h-3.5 w-3.5" />
                Pour les cabinets médicaux
              </Badge>

              <h1 className="mt-6 text-4xl font-bold leading-[1.12] tracking-tight text-medos-navy sm:text-5xl">
                Tous les services de votre cabinet,{" "}
                <span className="medos-gradient-text">
                  réunis dans un seul outil.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-medos-slate sm:text-lg">
                MedOS structure chaque service essentiel de votre cabinet médical —
                accueil, agenda, dossiers, facturation et pilotage — pour que votre
                équipe se concentre sur les patients.
              </p>
            </Reveal>

            <Reveal delay={120}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button size="lg" href="/cabinet/register">
                  Créer un espace cabinet
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button size="lg" variant="secondary" href="#services">
                  Découvrir les services
                </Button>
              </div>

              <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
                {TRUST_POINTS.map((point) => (
                  <li
                    key={point.label}
                    className="flex items-center gap-1.5 text-sm font-medium text-medos-ink/70"
                  >
                    <point.icon className="h-4 w-4 text-medos-teal" />
                    {point.label}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={150} className="relative">
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center lg:flex"
            >
              <span className="medos-pulse-ring absolute flex h-64 w-64 rounded-full border-2 border-medos-cyan/30" />
              <span className="medos-pulse-ring medos-pulse-ring-delay absolute flex h-64 w-64 rounded-full border-2 border-medos-teal/30" />
            </div>

            <div className="medos-float relative rounded-3xl border border-medos-line bg-medos-panel p-2 shadow-[0_32px_90px_-38px_var(--medos-glow)]">
              <div className="relative overflow-hidden rounded-2xl">
                <DashboardMockup />
                <div
                  aria-hidden
                  className="medos-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                />
              </div>

              <div className="absolute -left-4 top-12 hidden items-center gap-2.5 rounded-xl border border-medos-line bg-medos-panel/90 px-3.5 py-2.5 shadow-lg shadow-black/10 backdrop-blur-xl sm:flex lg:-left-6">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-medos-frost">
                  <CalendarDays className="h-4 w-4 text-medos-teal" />
                </span>
                <div className="leading-tight">
                  <p className="text-[10px] font-medium text-medos-slate">
                    Rendez-vous aujourd&rsquo;hui
                  </p>
                  <p className="text-sm font-bold tabular-nums text-medos-navy">24</p>
                </div>
              </div>

              <div className="absolute -right-4 bottom-24 hidden items-center gap-2.5 rounded-xl border border-medos-line bg-medos-panel/90 px-3.5 py-2.5 shadow-lg shadow-black/10 backdrop-blur-xl sm:flex lg:-right-6">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-medos-frost">
                  <Activity className="h-4 w-4 text-medos-teal" />
                </span>
                <div className="leading-tight">
                  <p className="text-[10px] font-medium text-medos-slate">
                    Taux de présence
                  </p>
                  <p className="text-sm font-bold tabular-nums text-medos-navy">96%</p>
                </div>
              </div>
            </div>

            <div className="relative mt-6 flex items-center justify-center gap-2">
              <span className="medos-live-dot h-2 w-2 rounded-full bg-emerald-500" />
              <p className="text-xs font-medium text-medos-slate">
                Console de pilotage en temps réel — aperçu de démonstration
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        id="pilotage"
        className="relative scroll-mt-24 overflow-hidden bg-background py-24 sm:py-28"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute right-0 top-24 h-80 w-80 rounded-full bg-medos-cyan/8 blur-[100px]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Console de pilotage"
            title="Le tableau de bord de votre cabinet,"
            highlight="pensé pour l'essentiel."
            description="Rendez-vous, patients, occupation et revenus : suivez votre activité en temps réel depuis une console unique, claire et partagée avec votre équipe."
          />

          <Reveal delay={120}>
            <div className="mt-14 rounded-3xl border border-medos-line bg-medos-panel p-5 shadow-[0_32px_90px_-42px_var(--medos-glow)] sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {KPIS.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="group rounded-2xl border border-medos-line bg-medos-mist p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-medos-teal/40 hover:bg-medos-panel hover:shadow-md hover:shadow-medos-teal/5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-medos-panel shadow-sm transition-colors group-hover:bg-medos-teal">
                        <kpi.icon className="h-4 w-4 text-medos-teal transition-colors group-hover:text-white" />
                      </span>
                      <span className="flex items-center gap-0.5 text-xs font-semibold text-medos-teal-dark">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        {kpi.trend}
                      </span>
                    </div>
                    <p className="mt-3 text-2xl font-bold tabular-nums text-medos-navy">
                      {kpi.value}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-medos-slate">
                      {kpi.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
                <div className="rounded-2xl border border-medos-line p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-medos-navy">
                        Rendez-vous de la semaine
                      </h3>
                      <p className="text-xs text-medos-slate">
                        Toutes spécialités confondues
                      </p>
                    </div>
                    <span className="rounded-full bg-medos-frost px-3 py-1 text-[11px] font-semibold text-medos-teal-dark">
                      Cette semaine
                    </span>
                  </div>
                  <AreaChart
                    data={[18, 26, 22, 34, 30, 42, 38]}
                    labels={["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]}
                  />
                </div>

                <div className="flex flex-col rounded-2xl border border-medos-line p-5">
                  <DonutChart value={96} label="Rendez-vous honorés" />
                  <div className="mt-5 flex-1 border-t border-medos-line pt-5">
                    <p className="mb-3 flex items-center gap-1.5 text-xs font-bold text-medos-navy">
                      <Clock className="h-3.5 w-3.5 text-medos-teal" />
                      Prochains rendez-vous
                    </p>
                    <ul className="space-y-3">
                      {APPOINTMENTS.map((appointment) => (
                        <li key={`${appointment.time}-${appointment.name}`} className="flex items-center gap-2.5">
                          <span className="rounded-md bg-medos-frost px-1.5 py-1 text-[10px] font-bold tabular-nums text-medos-teal-dark">
                            {appointment.time}
                          </span>
                          <span className="min-w-0 flex-1 leading-tight">
                            <span className="block truncate text-xs font-semibold text-medos-ink">
                              {appointment.name}
                            </span>
                            <span className="block truncate text-[11px] text-medos-slate">
                              {appointment.reason}
                            </span>
                          </span>
                          <StatusChip status={appointment.status} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-center text-[11px] text-medos-slate/70">
                Aperçu de la console de pilotage — données de démonstration.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        id="services"
        className="relative scroll-mt-24 overflow-hidden bg-medos-mist py-24 sm:py-28"
      >
        <div
          aria-hidden
          className="medos-dot-grid pointer-events-none absolute inset-0 opacity-30"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Services"
            title="Les services inclus dans"
            highlight="votre cabinet."
            description="Chaque service est conçu pour le quotidien d'un cabinet médical : simple pour l'équipe, fluide pour les patients."
          />

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((service, index) => (
              <Reveal key={service.title} delay={(index % 4) * 80}>
                <article className="group relative h-full overflow-hidden rounded-2xl border border-medos-line bg-medos-panel p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-medos-teal/40 hover:shadow-xl hover:shadow-medos-teal/5">
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-medos-teal to-medos-cyan transition-transform duration-300 group-hover:scale-x-100"
                  />
                  <span
                    aria-hidden
                    className="absolute -right-3 -top-3 h-16 w-16 rounded-full bg-medos-teal/6 blur-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div className="flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-medos-frost transition-colors group-hover:bg-medos-teal">
                      <service.icon className="h-5 w-5 text-medos-teal transition-colors group-hover:text-white" />
                    </span>
                    <span className="text-lg font-bold tabular-nums text-medos-line transition-colors group-hover:text-medos-teal/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-medos-navy">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-medos-slate">
                    {service.description}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-medos-navy py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-medos-cyan">
                Pourquoi MedOS
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Un cabinet organisé,{" "}
                <span className="text-medos-cyan">des journées plus légères.</span>
              </h2>
              <p className="mt-5 text-base leading-relaxed text-cyan-100/70">
                De l&apos;accueil à la facturation, tous vos services travaillent
                ensemble dans une plateforme unique.
              </p>
            </Reveal>
            <Reveal delay={120}>
              <ul className="space-y-4">
                {BENEFITS.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-medos-cyan" />
                    <span className="text-sm leading-relaxed text-cyan-100/90">
                      {benefit}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Button href="#commencer" size="lg">
                  Commencer gratuitement
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}