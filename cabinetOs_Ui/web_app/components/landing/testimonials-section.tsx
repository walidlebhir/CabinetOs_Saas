import { BadgeCheck, Quote, Star } from "lucide-react";

const TESTIMONIALS = [
  {
    initials: "CM",
    name: "Dr. Claire Martin",
    role: "Médecin généraliste · Lyon",
    quote:
      "Toute l'équipe a adopté MedOS en une semaine. Les rendez-vous, les dossiers et la facturation sont enfin au même endroit, sans double saisie.",
    tone: "from-[#0759c9] to-[#20bfd3]",
  },
  {
    initials: "KB",
    name: "Karim Bensalem",
    role: "Responsable de cabinet · Paris",
    quote:
      "Les rappels automatiques ont fait chuter les rendez-vous manqués de 40 %. Nos patients nous remercient et notre agenda respire.",
    tone: "from-indigo-500 to-violet-600",
  },
  {
    initials: "SL",
    name: "Sofia Lopez",
    role: "Directrice de clinique · Marseille",
    quote:
      "Le pilotage en temps réel nous permet de gérer trois sites sans stress. Une interface claire, un support réactif : exactement ce qu'il nous fallait.",
    tone: "from-amber-500 to-orange-600",
  },
];

export function TestimonialsSection() {
  return (
    <section
      id="temoignages"
      className="relative scroll-mt-28 overflow-hidden bg-background py-20 sm:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-medos-teal/8 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-medos-line bg-card/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-medos-teal-dark shadow-sm backdrop-blur dark:text-medos-teal">
            <span className="medos-live-dot h-1.5 w-1.5 rounded-full bg-medos-teal" />
            Témoignages
          </span>
          <h2 className="mt-4 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
            Ils ont retrouvé du temps{" "}
            <span className="medos-gradient-text">pour leurs patients.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Des équipes de toutes tailles nous font confiance au quotidien pour
            simplifier leur organisation.
          </p>

          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-border bg-card px-4 py-2 shadow-sm">
            <span className="flex items-center gap-0.5 text-amber-500">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className="h-4 w-4 fill-current"
                  strokeWidth={0}
                />
              ))}
            </span>
            <span className="text-sm font-bold text-foreground">4,9/5</span>
            <span className="h-4 w-px bg-border" />
            <span className="text-xs text-muted-foreground">
              1 240 avis vérifiés
            </span>
          </div>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <div key={testimonial.name} className="h-full">
              <figure className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-medos-teal/30 hover:shadow-lg">
                <Quote
                  aria-hidden
                  className="absolute right-5 top-5 h-8 w-8 text-medos-teal/10"
                />

                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }).map((_, starIndex) => (
                    <Star
                      key={starIndex}
                      className="h-4 w-4 fill-current"
                      strokeWidth={0}
                    />
                  ))}
                </div>

                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>

                <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${testimonial.tone} text-xs font-bold text-white shadow-sm`}
                  >
                    {testimonial.initials}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                      {testimonial.name}
                      <BadgeCheck className="h-4 w-4 text-medos-teal" />
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {testimonial.role}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
