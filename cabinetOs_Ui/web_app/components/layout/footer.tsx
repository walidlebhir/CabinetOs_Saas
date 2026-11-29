import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";

const QUICK_LINKS = [
  { label: "À propos", href: "/#plateforme" },
  { label: "Services", href: "/#services" },
  { label: "Modules", href: "/#services" },
  { label: "Témoignages", href: "/#temoignages" },
  { label: "Créer un compte cabinet", href: "/cabinet/register" },
  { label: "Contact", href: "/#contact" },
];

const PATIENT_LINKS = [
  { label: "Prendre rendez-vous", href: "/#demo" },
  { label: "Créer un compte patient", href: "/register" },
  { label: "Espace patient", href: "/login" },
  { label: "FAQ", href: "/#plateforme" },
  { label: "Dossier médical", href: "/login" },
];

const SOCIALS = [
  {
    label: "Facebook",
    path: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  },
  {
    label: "Instagram",
    path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zm0 10.162a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z",
  },
  {
    label: "X (Twitter)",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    label: "LinkedIn",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
];

export function Footer() {
  return (
    <footer
      id="contact"
      className="relative scroll-mt-24 overflow-hidden bg-[#0B1F1B] text-white dark:bg-[#061310]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="medos-dot-grid absolute inset-0 opacity-[0.06]" />
        <div className="absolute -left-32 top-0 h-80 w-80 rounded-full bg-[#117A65]/25 blur-[110px]" />
        <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#2FAF96]/20 blur-[120px]" />
        <span className="absolute -bottom-24 right-0 hidden text-[11rem] font-bold leading-none tracking-tighter text-white/[0.025] lg:block">
          MedOS
        </span>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.45fr_1fr_1fr_1.25fr] lg:gap-10">
          <div>
            <Logo dark />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-slate-300/80">
              La plateforme tout-en-un pour gérer, connecter et faire grandir
              votre cabinet médical. Moins d&rsquo;administratif, plus de temps
              pour les soins.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-[11px] font-medium text-[#C8E8DF]/80 backdrop-blur">
              <span className="medos-live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Tous les systèmes opérationnels
            </div>

            <div className="mt-7 flex items-center gap-2.5">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href="#"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300/80 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#2FAF96] hover:bg-[#117A65] hover:text-white"
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-3.5 w-3.5"
                  >
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
              Liens rapides
            </h3>
            <ul className="mt-5 space-y-3">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-slate-300/70 transition-colors hover:text-[#8FF0D7]"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3 w-3 -translate-y-px opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
              Info patients
            </h3>
            <ul className="mt-5 space-y-3">
              {PATIENT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-slate-300/70 transition-colors hover:text-[#8FF0D7]"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3 w-3 -translate-y-px opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
              Contact &amp; paiement
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-slate-300/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8FF0D7]" />
                <span>
                  24 rue de la Santé
                  <br />
                  75014 Paris, France
                </span>
              </li>
              <li>
                <a
                  href="tel:+33184802020"
                  className="flex items-center gap-2.5 transition-colors hover:text-[#8FF0D7]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#8FF0D7]" />
                  +33 1 84 80 20 20
                </a>
              </li>
              <li>
                <a
                  href="mailto:contact@medos.fr"
                  className="flex items-center gap-2.5 transition-colors hover:text-[#8FF0D7]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#8FF0D7]" />
                  contact@medos.fr
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#8FF0D7]" />
                Lun – Sam : 8h00 – 20h00
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {["VISA", "Mastercard", "PayPal"].map((payment) => (
                <span
                  key={payment}
                  className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[9px] font-bold tracking-wide text-slate-200"
                >
                  {payment}
                </span>
              ))}
            </div>

            <div className="mt-5 inline-flex items-center gap-1.5 text-[11px] text-slate-300/60">
              <ShieldCheck className="h-3.5 w-3.5 text-[#8FF0D7]" />
              Paiement sécurisé · Données HDS
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
