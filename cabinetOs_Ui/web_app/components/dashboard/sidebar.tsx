"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import {
  ADMIN_SIDEBAR_SECTIONS,
  type SidebarSection,
} from "@/components/dashboard/nav-config";
import { cn } from "@/lib/utils";

/** Petit point circulaire : actif pour la page courante, animé pendant la navigation. */
function LinkStatusDot({ active }: { active: boolean }) {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden
      className={cn(
        "ml-auto h-1.5 w-1.5 shrink-0 rounded-full transition-opacity",
        pending
          ? "animate-pulse bg-medos-cyan opacity-100"
          : active
            ? "bg-medos-teal opacity-100"
            : "opacity-0"
      )}
    />
  );
}

type DashboardSidebarProps = {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  sections?: SidebarSection[];
  brandTitle?: string;
  brandRole?: string;
  brandInitials?: string;
};

export function DashboardSidebar({
  mobileOpen,
  onCloseMobile,
  sections = ADMIN_SIDEBAR_SECTIONS,
  brandTitle = "Espace cabinet",
  brandRole = "Administrateur",
  brandInitials = "AC",
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const homeHref = sections[0]?.items[0]?.href ?? "/";

  const isActive = (href: string) =>
    href === homeHref ? pathname === href : pathname.startsWith(href);

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-medos-navy-deep/45 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={cn(
          "medical-sidebar fixed inset-y-0 left-0 z-50 flex w-68 flex-col border-r border-medos-line bg-white shadow-xl transition-transform duration-300 lg:translate-x-0 lg:shadow-none",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="medical-sidebar-brand flex h-20 shrink-0 items-center justify-between border-b border-medos-line px-5">
          <Link href={homeHref} aria-label={brandTitle} className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-medos-teal">
            <Logo />
          </Link>
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={onCloseMobile}
            className="medical-sidebar-close flex h-9 w-9 items-center justify-center rounded-lg border border-medos-line text-medos-navy transition-colors hover:bg-medos-frost lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="medos-scroll min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Navigation principale">
          {sections.map((section) => (
            <div key={section.label}>
              <p className="medical-sidebar-label px-3 pb-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-medos-slate/80">
                {section.label}
              </p>
              <ul className="space-y-0.5">
                {section.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onCloseMobile}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={cn(
                        "medical-nav-link group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                        isActive(item.href)
                          ? "bg-medos-frost text-medos-teal-dark"
                          : "text-medos-ink/70 hover:bg-medos-mist hover:text-medos-teal-dark"
                      )}
                    >
                      <span
                        className={cn(
                          "medical-nav-icon flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors",
                          isActive(item.href)
                            ? "border-medos-teal/30 bg-medos-teal/15 text-medos-teal"
                            : "border-transparent bg-medos-mist text-medos-slate/80 group-hover:border-medos-line group-hover:bg-medos-frost group-hover:text-medos-teal"
                        )}
                      >
                        <item.icon className="h-[17px] w-[17px]" />
                      </span>
                      <span className="truncate">{item.title}</span>
                      <LinkStatusDot active={isActive(item.href)} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="medical-sidebar-footer shrink-0 border-t border-medos-line p-4">
          <div className="medical-sidebar-account flex items-center gap-3 rounded-xl border border-medos-line bg-card p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-medos-teal text-xs font-bold text-white shadow-sm shadow-medos-teal/25">
              {brandInitials}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[13px] font-semibold text-medos-navy">
                {brandTitle}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 truncate text-[11px] text-medos-slate">
                <ShieldCheck className="h-3 w-3 shrink-0 text-medos-teal" aria-hidden />
                {brandRole}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
