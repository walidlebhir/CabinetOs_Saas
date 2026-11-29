import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Cloud,
  HeartPulse,
  LockKeyhole,
  Play,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { DashboardMockup } from "@/components/mockups/dashboard-mockup";
import { AnimatedCounter } from "@/components/ui/animated-counter";

const COMMITMENTS = [
  { icon: ShieldCheck, label: "Hébergement HDS en France" },
  { icon: LockKeyhole, label: "Accès sécurisé par rôle" },
  { icon: Cloud, label: "Sauvegardes automatiques" },
  { icon: CheckCircle2, label: "Conformité RGPD" },
];

const KPIS = [
  {
    icon: Award,
    value: 20,
    suffix: "+",
    label: "Années d'expertise",
    description: "santé & logiciel",
  },
  {
    icon: Users,
    value: 50,
    suffix: "+",
    label: "Experts métier",
    description: "à vos côtés",
  },
  {
    icon: HeartPulse,
    value: 20,
    suffix: "K+",
    label: "Patients suivis",
    description: "chaque année",
  },
  {
    icon: TrendingUp,
    value: 98,
    suffix: "%",
    label: "Satisfaction",
    description: "des utilisateurs",
  },
];

export function PlatformSection() {
  return (
    <section
      id="plateforme"
      className="relative scroll-mt-28 overflow-hidden border-y border-border bg-muted/40 py-20 sm:py-24"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="medos-dot-grid absolute inset-0 opacity-40" />
        <div className="absolute -right-40 top-10 h-96 w-96 rounded-full bg-medos-teal/10 blur-[120px]" />
        <div className="absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-medos-indigo/8 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 xl:gap-16">
          <div>
            <div className="group relative overflow-hidden rounded-[2rem] border border-border bg-card p-2 shadow-[0_30px_80px_-40px_rgba(11,31,27,0.45)]">
              <div className="relative max-h-[24rem] overflow-hidden rounded-[1.5rem] sm:max-h-[30rem] lg:max-h-none">
                <DashboardMockup />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F1B]/85 via-[#0B1F1B]/15 to-transparent" />

                <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur-md">
                  Aperçu interactif
                </span>

                <Link
                  href="/cabinet"
                  aria-label="Découvrir la plateforme MedOS"
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3"
                >
                  <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white text-medos-teal-dark shadow-2xl transition-transform duration-300 group-hover:scale-105">
                    <span className="medos-pulse-ring absolute inset-0 rounded-full border border-white/60" />
                    <Play className="relative ml-0.5 h-6 w-6 fill-current" />
                  </span>
                  <span className="rounded-full bg-black/25 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                    Découvrir la plateforme en 2 min
                  </span>
                </Link>
              </div>
            </div>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {COMMITMENTS.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-card/70 px-3.5 py-3 text-sm font-medium text-foreground backdrop-blur"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-medos-teal/12 text-medos-teal-dark dark:text-medos-teal">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  {item.label}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-medos-teal/20 bg-medos-teal/8 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-medos-teal-dark dark:text-medos-teal">
              <span className="medos-live-dot h-1.5 w-1.5 rounded-full bg-medos-teal" />
              La confiance en chiffres
            </span>

            <h2 className="mt-5 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
              Une plateforme éprouvée,{" "}
              <span className="medos-gradient-text">des équipes sereines.</span>
            </h2>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Depuis plus de 20 ans, nous accompagnons les cabinets et les
              cliniques dans leur transition numérique, avec un seul objectif :
              libérer du temps pour les soins.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              {KPIS.map((kpi) => (
                <div
                  key={kpi.label}
                  className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-medos-teal/30 hover:shadow-md"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-medos-teal/10 text-medos-teal-dark transition-colors group-hover:bg-medos-teal group-hover:text-white dark:text-medos-teal dark:group-hover:text-[#041613]">
                    <kpi.icon className="h-4 w-4" />
                  </span>
                  <p className="mt-4 text-3xl font-bold tracking-tight text-foreground">
                    <AnimatedCounter value={kpi.value} suffix={kpi.suffix} />
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {kpi.label}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {kpi.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-medos-teal/20 bg-medos-teal/6 p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-medos-teal/12 text-medos-teal-dark dark:text-medos-teal">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <p className="text-xs leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">
                  La sécurité n&rsquo;est pas une option.
                </span>{" "}
                Chiffrement, journalisation des accès et hébergement HDS font
                partie de notre ADN.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
