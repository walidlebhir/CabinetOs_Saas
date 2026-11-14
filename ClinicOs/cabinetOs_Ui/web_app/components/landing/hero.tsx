import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  HeartPulse,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoForm } from "@/components/landing/demo-form";

const PILLARS = [
  {
    icon: Stethoscope,
    title: "Praticiens connectés",
    description: "Un agenda partagé",
  },
  {
    icon: ShieldCheck,
    title: "Données protégées",
    description: "Hébergement HDS",
  },
  {
    icon: HeartPulse,
    title: "Suivi personnalisé",
    description: "Parcours patient",
  },
];

const PATIENT_INITIALS = ["CM", "KB", "SL"];

export function Hero() {
  return (
    <section
      id="accueil"
      className="relative isolate scroll-mt-28 overflow-hidden bg-background pb-14 pt-32 sm:pt-36 lg:pb-20 lg:pt-40"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--medos-frost),transparent_60%)]" />
        <div className="medos-grid absolute inset-0 opacity-60" />
        <div className="medos-aurora absolute -left-40 top-6 h-[30rem] w-[30rem] rounded-full bg-medos-teal/12 blur-[120px]" />
        <div className="medos-aurora-slow absolute -right-32 top-24 h-[34rem] w-[34rem] rounded-full bg-medos-indigo/10 blur-[130px]" />
        <div className="absolute bottom-0 left-1/2 h-64 w-[46rem] -translate-x-1/2 rounded-full bg-medos-cyan/8 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_1.08fr] xl:gap-16">
          <div className="relative z-10">
            <div className="medos-rise inline-flex max-w-full items-center gap-2 rounded-full border border-medos-line bg-card/80 py-1.5 pl-1.5 pr-4 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur-xl">
              <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-medos-teal/12 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-medos-teal-dark dark:text-medos-teal">
                <Sparkles className="h-3 w-3" />
                Nouveau
              </span>
              <span className="truncate">
                Soins de confiance &amp; gestion simplifiée
              </span>
            </div>

            <h1 className="medos-rise medos-rise-1 mt-7 text-balance text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl xl:text-[3.65rem]">
              La gestion de votre cabinet,{" "}
              <span className="medos-gradient-text">notre priorité absolue.</span>
            </h1>

            <p className="medos-rise medos-rise-2 mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Rendez-vous, dossiers patients, facturation et pilotage : MedOS
              réunit toute votre activité dans une plateforme simple, sécurisée
              et pensée pour les soignants.
            </p>

            <div className="medos-rise medos-rise-3 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="lg" href="#demo" className="group">
                Demander une démo
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Button>
              <Button
                size="lg"
                variant="secondary"
                href="#plateforme"
                className="group border-medos-line bg-card/70 backdrop-blur"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-medos-teal/12">
                  <PlayCircle className="h-4 w-4 text-medos-teal-dark dark:text-medos-teal" />
                </span>
                Voir la plateforme
              </Button>
            </div>

            <div className="medos-rise medos-rise-3 mt-9 grid gap-3 sm:grid-cols-3">
              {PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-card/70 px-3 py-2.5 shadow-sm backdrop-blur"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-medos-teal/12 text-medos-teal-dark dark:text-medos-teal">
                    <pillar.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-[11px] font-semibold text-foreground">
                      {pillar.title}
                    </span>
                    <span className="block truncate text-[10px] text-muted-foreground">
                      {pillar.description}
                    </span>
                  </span>
                </div>
              ))}
            </div>

            <div className="medos-rise medos-rise-4 mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex -space-x-2">
                {PATIENT_INITIALS.map((initials, index) => (
                  <span
                    key={initials}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-gradient-to-br from-[#117A65] to-[#0B1F1B] text-[9px] font-bold text-white"
                    style={{ zIndex: PATIENT_INITIALS.length - index }}
                  >
                    {initials}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className="h-3.5 w-3.5 fill-current"
                      strokeWidth={0}
                    />
                  ))}
                </span>
                <p className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">4,9/5</span>{" "}
                  · 20 000+ patients accompagnés
                </p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-medos-teal/15 via-transparent to-medos-indigo/10 blur-2xl"
            />

            <div className="relative h-[340px] overflow-hidden rounded-[2rem] border border-medos-line bg-medos-panel shadow-[0_40px_100px_-40px_var(--medos-glow)] sm:h-[420px] xl:h-[470px]">
              <Image
                src="/photomedecin.jpg"
                alt="Médecin souriant dans un cabinet moderne"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 46vw"
                className="object-cover object-[50%_24%]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1F1B]/60 via-transparent to-transparent" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1F1B]/15 to-transparent" />

              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur-md">
                <BadgeCheck className="h-3.5 w-3.5" />
                Plateforme certifiée HDS
              </div>

              <div className="absolute right-4 top-4 flex items-center gap-2 rounded-xl border border-white/25 bg-white/15 px-3 py-2 text-white backdrop-blur-md">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-amber-500">
                  <Star className="h-4 w-4 fill-current" strokeWidth={0} />
                </span>
                <span className="leading-tight">
                  <span className="block text-xs font-bold">4,9 / 5</span>
                  <span className="block text-[9px] text-white/80">
                    Satisfaction client
                  </span>
                </span>
              </div>
            </div>

            <div
              id="demo"
              className="relative z-10 -mt-24 scroll-mt-32 px-2 sm:px-8 xl:px-5"
            >
              <DemoForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
