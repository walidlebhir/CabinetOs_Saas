import { Layers, Users, Puzzle, Cloud } from "lucide-react";
import { SectionHeading } from "@/components/layout/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { cn } from "@/lib/utils";

const STATS = [
  {
    icon: Layers,
    value: 1,
    suffix: "",
    label: "plateforme centralisée",
  },
  {
    icon: Users,
    value: 4,
    suffix: "",
    label: "types d'utilisateurs",
  },
  {
    icon: Puzzle,
    value: 10,
    suffix: "+",
    label: "modules métier",
  },
  {
    icon: Cloud,
    value: 24,
    suffix: "/7",
    label: "accès cloud sécurisé",
  },
];

export function StatsSection() {
  return (
    <section
      id="apropos"
      className="relative scroll-mt-24 overflow-hidden bg-medos-mist py-24 sm:py-28"
    >
      <div
        aria-hidden
        className="medos-dot-grid pointer-events-none absolute inset-0 opacity-30"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="MedOS en bref"
          title="Une plateforme complète,"
          highlight="conçue pour votre établissement."
        />

        <Reveal delay={120}>
          <dl className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((stat, index) => (
              <div
                key={stat.label}
                className="group relative overflow-hidden rounded-3xl border border-medos-line bg-medos-panel px-6 py-9 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-medos-teal/40 hover:shadow-xl hover:shadow-medos-teal/5"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-medos-teal/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                />
                <span className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-medos-teal to-medos-cyan text-white shadow-lg shadow-medos-teal/25 transition-transform duration-300 group-hover:scale-105">
                  <stat.icon className="h-5 w-5" />
                </span>
                <dd
                  className={cn(
                    "relative mt-5 text-4xl font-bold tracking-tight text-medos-navy sm:text-5xl"
                  )}
                >
                  <AnimatedCounter
                    value={stat.value}
                    suffix={stat.suffix}
                    duration={1200 + index * 120}
                  />
                </dd>
                <dt className="relative mt-2 text-sm font-medium text-medos-slate">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={200}>
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-medos-slate">
            Des capacités conçues pour couvrir l&rsquo;ensemble des besoins
            d&rsquo;un cabinet médical ou d&rsquo;une clinique, sans multiplier
            les outils.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
