"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  LogIn,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Accueil", href: "/#accueil" },
  { label: "Modules", href: "/#services" },
  { label: "Plateforme", href: "/#plateforme" },
  { label: "Témoignages", href: "/#temoignages" },
  { label: "Pour les cabinets", href: "/cabinet" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-all duration-300",
        scrolled || open
          ? "border-border/80 bg-background/90 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.55)] backdrop-blur-xl"
          : "border-border/40 bg-background/70 backdrop-blur-md"
      )}
    >
      <div
        className={cn(
          "hidden h-9 w-full border-b border-border/60 bg-muted/60 lg:block",
          scrolled && "lg:hidden"
        )}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 text-[11px] text-muted-foreground sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-5">
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <MapPin className="h-3 w-3 text-medos-teal" />
              24 rue de la Santé, 75014 Paris
            </span>
            <a
              href="tel:+33184802020"
              className="flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-medos-teal-dark dark:hover:text-medos-teal"
            >
              <Phone className="h-3 w-3 text-medos-teal" />
              +33 1 84 80 20 20
            </a>
            <a
              href="mailto:contact@medos.fr"
              className="hidden items-center gap-1.5 whitespace-nowrap transition-colors hover:text-medos-teal-dark xl:flex dark:hover:text-medos-teal"
            >
              <Mail className="h-3 w-3 text-medos-teal" />
              contact@medos.fr
            </a>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
            <Clock className="h-3 w-3 text-medos-teal" />
            Lun – Sam : 8h00 – 20h00
          </span>
        </div>
      </div>

      <div
        className={cn(
          "mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 transition-all duration-300 sm:px-6 lg:px-8",
          scrolled ? "h-16" : "h-[4.5rem]"
        )}
      >
        <Link href="/" aria-label="MedOS — Accueil" className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden shrink-0 items-center gap-0.5 xl:flex">
          {NAV_LINKS.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "group relative whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium transition-colors 2xl:px-3.5",
                index === 0
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {link.label}
              <span
                className={cn(
                  "absolute inset-x-2.5 -bottom-0.5 h-0.5 origin-left rounded-full bg-medos-teal transition-transform duration-300 2xl:inset-x-3.5",
                  index === 0
                    ? "scale-x-100"
                    : "scale-x-0 group-hover:scale-x-100"
                )}
              />
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/#services"
            aria-label="Rechercher un module"
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-border bg-card/70 text-muted-foreground transition-colors hover:border-medos-teal/40 hover:text-medos-teal-dark md:flex dark:hover:text-medos-teal"
          >
            <Search className="h-4 w-4" />
          </Link>

          <ThemeToggle />

          <Link
            href="/login"
            className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold text-muted-foreground transition-colors hover:text-foreground lg:inline-flex"
          >
            <LogIn className="h-4 w-4" />
            Connexion
          </Link>

          <Button
            size="sm"
            href="/#demo"
            className="hidden rounded-full px-4 shadow-lg shadow-medos-teal/20 sm:inline-flex"
          >
            <CalendarCheck className="h-4 w-4" />
            Demander une démo
          </Button>

          <button
            type="button"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOpen((value) => !value)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/70 text-foreground backdrop-blur transition-colors hover:border-medos-teal/40 xl:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-border bg-background/95 px-4 pb-6 pt-3 backdrop-blur-xl xl:hidden">
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-medos-teal-dark dark:hover:text-medos-teal"
                >
                  {link.label}
                  <ArrowRight className="h-4 w-4 text-muted-foreground/50" />
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-3 rounded-xl border border-border bg-muted/50 px-3 py-3 text-xs text-muted-foreground">
            <a
              href="tel:+33184802020"
              className="flex items-center gap-2 py-1 transition-colors hover:text-foreground"
            >
              <Phone className="h-3.5 w-3.5 text-medos-teal" />
              +33 1 84 80 20 20
            </a>
            <a
              href="mailto:contact@medos.fr"
              className="flex items-center gap-2 py-1 transition-colors hover:text-foreground"
            >
              <Mail className="h-3.5 w-3.5 text-medos-teal" />
              contact@medos.fr
            </a>
          </div>

          <div className="mt-4 flex flex-col gap-2.5">
            <Button
              variant="secondary"
              href="/login"
              onClick={() => setOpen(false)}
            >
              <LogIn className="h-4 w-4" />
              Connexion
            </Button>
            <Button href="/#demo" onClick={() => setOpen(false)}>
              <CalendarCheck className="h-4 w-4" />
              Demander une démo
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
