import {
  CalendarCheck,
  Headphones,
  ShieldCheck,
  Users,
} from "lucide-react";

const TRUST_ITEMS = [
  {
    icon: Headphones,
    title: "Support 24/7",
    description: "Une équipe à votre écoute",
  },
  {
    icon: CalendarCheck,
    title: "Mise en route en 48 h",
    description: "Sans interrompre votre activité",
  },
  {
    icon: ShieldCheck,
    title: "Hébergement HDS",
    description: "Données de santé protégées",
  },
  {
    icon: Users,
    title: "+20 000 patients",
    description: "Accompagnés chaque année",
  },
];

export function TrustBanner() {
  return (
    <section className="border-y border-border bg-muted/50">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-0 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {TRUST_ITEMS.map((item, index) => (
          <div
            key={item.title}
            className={[
              "group flex items-center gap-3.5 py-6 lg:px-6",
              index !== 0 ? "border-t border-border sm:border-t-0" : "",
              index % 2 === 1 ? "sm:border-l" : "",
              index === 2 ? "sm:border-t lg:border-t-0" : "",
              index === 3 ? "sm:border-t lg:border-t-0" : "",
              index !== 0 ? "lg:border-l" : "",
            ].join(" ")}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-medos-teal/15 bg-medos-teal/10 text-medos-teal-dark transition-colors duration-300 group-hover:bg-medos-teal group-hover:text-white dark:text-medos-teal dark:group-hover:text-[#041613]">
              <item.icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-foreground">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
