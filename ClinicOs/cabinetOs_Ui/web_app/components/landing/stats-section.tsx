import { Layers, Users, Puzzle, Cloud } from "lucide-react";
import { SectionHeading } from "@/components/layout/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

const STATS = [
  {
    icon: Layers,
    value: "1",
    label: "plateforme centralisée",
    accent: "from-medos-teal to-medos-cyan",
  },
  {
    icon: Users,
    value: "4",
    label: "types d'utilisateurs",
    accent: "from-medos-teal to-medos-cyan",
  },
  {
    icon: Puzzle,
    value: "10+",
    label: "modules métier",
    accent: "from-medos-teal to-medos-cyan",
  },
  {
    icon: Cloud,
    value: "24/7",
    label: "accès cloud sécurisé",
    accent: "from-medos-teal to-medos-cyan",
  },
];

export function StatsSection() {
  return (
    <section id="apropos" className="scroll-mt-24 bg-white pb-20 md:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="MedOS en bref"
          title="Une plateforme complète,"
          highlight="conçue pour votre établissement."
        />

        <Reveal delay={120}>
          <dl className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-medos-line bg-medos-line shadow-sm sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="relative flex flex-col items-center overflow-hidden bg-gradient-to-b from-medos-frost to-white px-6 py-10 text-center"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-medos-teal/8 blur-2xl"
                />
                <span
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm shadow-medos-teal/30",
                    stat.accent
                  )}
                >
                  <stat.icon className="h-5 w-5" />
                </span>
                <dd className="mt-4 text-4xl font-bold tracking-tight text-medos-navy sm:text-5xl">
                  {stat.value}
                </dd>
                <dt className="mt-2 text-sm font-medium text-medos-slate">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={200}>
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-medos-slate">
            Des capacités conçues pour couvrir l&rsquo;ensemble des besoins d&rsquo;un
            cabinet médical ou d&rsquo;une clinique, sans multiplier les outils.
          </p>
        </Reveal>
      </div>
    </section>
  );
}