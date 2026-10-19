import {
  Sparkles,
  ArrowRight,
  CheckCircle,
  Activity,
  BellRing,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const TRUST_POINTS = ["Simple à configurer", "Sécurisé", "Accessible partout"];

export function Hero() {
  return (
    <section
      id="accueil"
      className="relative overflow-hidden bg-gradient-to-b from-medos-frost via-medos-mist to-white pb-20 pt-32 sm:pt-40"
    >
      <div className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-medos-cyan/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-52 top-1/2 h-[420px] w-[420px] rounded-full bg-medos-teal/8 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1fr_1.08fr] lg:gap-12 lg:px-8">
        <div>
          <Badge>
            <Sparkles className="h-3.5 w-3.5" />
            Medical Operating System
          </Badge>

          <h1 className="mt-6 text-4xl font-bold leading-[1.12] tracking-tight text-medos-navy sm:text-5xl xl:text-[3.4rem]">
            Le système d&rsquo;exploitation de votre{" "}
            <span className="text-medos-teal">cabinet médical</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-medos-slate sm:text-lg">
            Centralisez vos rendez-vous, médecins, patients, dossiers médicaux,
            planning et pilotage dans une seule plateforme.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button size="lg" href="#commencer">
              Commencer gratuitement
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button size="lg" variant="secondary" href="#fonctionnalites">
              Découvrir la plateforme
            </Button>
          </div>

          <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
            {TRUST_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-center gap-1.5 text-sm font-medium text-medos-ink/70"
              >
                <CheckCircle className="h-4 w-4 text-medos-teal" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative lg:pl-4 lg:-mr-[max(0.5rem,calc(50vw_-_39.5rem))]">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center lg:flex"
          >
            <span className="medos-pulse-ring absolute flex h-64 w-64 rounded-full border-2 border-medos-cyan/30" />
            <span className="medos-pulse-ring medos-pulse-ring-delay absolute flex h-64 w-64 rounded-full border-2 border-medos-teal/30" />
          </div>

          <div className="medos-float relative">
            <div className="relative overflow-hidden rounded-3xl border border-medos-line bg-medos-frost shadow-[0_32px_70px_-28px_rgba(6,59,92,0.4)]">
              <div className="relative aspect-[4/5] w-full sm:aspect-[5/4] lg:aspect-[5/4]">
                <Image
                  src="/photomedecin.jpg"
                  alt="Équipe soignante dans un cabinet médical moderne"
                  fill
                  priority
                  sizes="(min-width: 64rem) 44vw, 92vw"
                  className="object-cover"
                />

                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-medos-navy/60 via-medos-navy/5 to-transparent"
                />

                <div
                  aria-hidden
                  className="medos-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                />

                <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-medos-cyan">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                    MedOS en temps réel
                  </p>
                  <p className="mt-1.5 text-lg font-bold text-white drop-shadow-sm sm:text-xl">
                    Votre cabinet, piloté intelligemment.
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -left-4 top-10 hidden items-center gap-3 rounded-xl border border-medos-line bg-white px-4 py-3 shadow-lg shadow-medos-navy/10 sm:flex lg:-left-6 lg:top-14">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-medos-frost">
                <Activity className="h-4 w-4 text-medos-teal" />
              </span>
              <div className="leading-tight">
                <p className="text-[11px] font-medium text-medos-slate">
                  Taux d&rsquo;occupation
                </p>
                <p className="text-base font-bold tabular-nums text-medos-navy">
                  92%
                </p>
              </div>
            </div>

            <div className="absolute -right-4 bottom-16 hidden items-center gap-3 rounded-xl border border-medos-line bg-white px-4 py-3 shadow-lg shadow-medos-navy/10 sm:flex lg:-right-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-medos-frost">
                <BellRing className="h-4 w-4 text-medos-teal" />
              </span>
              <div className="leading-tight">
                <p className="text-[11px] font-semibold text-medos-navy">
                  Rappel envoyé
                </p>
                <p className="text-[10px] text-medos-slate">
                  Automatiquement, avant chaque RDV
                </p>
              </div>
            </div>

            <div className="absolute -top-4 right-6 hidden items-center gap-2 rounded-full border border-medos-line bg-white px-3 py-1.5 shadow-md shadow-medos-navy/10 md:flex">
              <ShieldCheck className="h-3.5 w-3.5 text-medos-teal" />
              <span className="text-[11px] font-semibold text-medos-navy">
                Données sécurisées
              </span>
            </div>
          </div>

          <div className="relative mt-6 flex items-center justify-center gap-2 lg:mt-8">
            <span className="medos-live-dot h-2 w-2 rounded-full bg-emerald-500" />
            <p className="text-xs font-medium text-medos-slate">
              Plateforme en temps réel — données synchronisées en direct
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}