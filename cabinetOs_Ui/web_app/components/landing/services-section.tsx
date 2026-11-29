import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BellRing,
  CalendarCheck,
  FileText,
  Receipt,
  Stethoscope,
  Video,
} from "lucide-react";
import { SectionHeading } from "@/components/layout/section-heading";
import { SpotlightCard } from "@/components/ui/spotlight-card";

const SERVICES = [
  {
    icon: CalendarCheck,
    title: "Agenda & rendez-vous",
    description:
      "Une prise de rendez-vous en ligne, des confirmations automatiques et un planning toujours à jour.",
  },
  {
    icon: FileText,
    title: "Dossiers patients",
    description:
      "Historique complet, ordonnances et documents médicaux réunis dans un dossier sécurisé.",
  },
  {
    icon: Receipt,
    title: "Facturation & paiements",
    description:
      "Encaissez, suivez les remboursements et éditez vos documents en quelques clics.",
  },
  {
    icon: Video,
    title: "Téléconsultation",
    description:
      "Consultez à distance avec une salle d'attente virtuelle et un partage de documents intégré.",
  },
  {
    icon: BellRing,
    title: "Automatisations & rappels",
    description:
      "Réduisez les rendez-vous manqués grâce aux rappels SMS et emails envoyés au bon moment.",
  },
  {
    icon: BarChart3,
    title: "Pilotage & analytique",
    description:
      "Suivez votre activité, vos revenus et la satisfaction patient avec des tableaux de bord clairs.",
  },
];

export function ServicesSection() {
  return (
    <section
      id="services"
      className="relative scroll-mt-28 overflow-hidden bg-background py-20 sm:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-medos-teal/8 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            align="left"
            reveal={false}
            eyebrow="Modules & services"
            title="Tout ce dont votre cabinet a besoin,"
            highlight="au même endroit."
            description="Des outils pensés pour le quotidien des équipes médicales, qui communiquent entre eux et vous font gagner un temps précieux."
          />
          <Link
            href="/cabinet"
            className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-medos-line bg-card px-4 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-all hover:border-medos-teal/40 hover:text-medos-teal-dark dark:hover:text-medos-teal lg:self-end"
          >
            Voir tous les modules
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, index) => (
            <SpotlightCard
              key={service.title}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-medos-teal/40 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-teal/10 text-medos-teal-dark transition-colors duration-300 group-hover:bg-medos-teal group-hover:text-white dark:text-medos-teal dark:group-hover:text-[#041613]">
                  <service.icon className="h-5.5 w-5.5" />
                </span>
                <span className="font-mono text-[11px] font-semibold text-muted-foreground/50">
                  0{index + 1}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-bold tracking-tight text-foreground">
                {service.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {service.description}
              </p>

              <Link
                href="/cabinet"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-medos-teal-dark transition-colors hover:text-medos-teal dark:text-medos-teal"
              >
                En savoir plus
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </SpotlightCard>
          ))}
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Stethoscope className="h-4 w-4 text-medos-teal" />
          Une plateforme modulaire qui s&rsquo;adapte à votre organisation.
        </div>
      </div>
    </section>
  );
}
