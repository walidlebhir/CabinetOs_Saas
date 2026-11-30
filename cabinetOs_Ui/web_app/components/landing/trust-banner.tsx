import Link from "next/link";
import { Building2, CalendarDays, FolderOpen, UserRound } from "lucide-react";

const ACCESS = [
  { icon: CalendarDays, title: "Mes rendez-vous", description: "Consulter et organiser mon agenda", href: "/login" },
  { icon: FolderOpen, title: "Mon dossier médical", description: "Retrouver mes documents", href: "/login" },
  { icon: Building2, title: "Espace cabinet", description: "Découvrir les outils de gestion", href: "/cabinet" },
  { icon: UserRound, title: "Espace patient", description: "Créer mon compte personnel", href: "/register" },
];

export function TrustBanner() {
  return (
    <section aria-label="Accès rapides" className="border-y border-medos-line bg-medos-mist/60 py-5">
      <div className="mx-auto grid max-w-7xl gap-3 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {ACCESS.map(({ icon: Icon, title, description, href }) => (
          <Link key={title} href={href} className="group flex items-center gap-3 rounded-xl border border-medos-line bg-card p-4 transition-colors hover:border-medos-teal/40 hover:bg-medos-frost focus-visible:outline-2 focus-visible:outline-medos-teal">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-medos-frost text-medos-teal"><Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden /></span>
            <span><span className="block text-sm font-semibold text-medos-navy">{title}</span><span className="mt-1 block text-xs text-medos-slate">{description}</span></span>
          </Link>
        ))}
      </div>
    </section>
  );
}
