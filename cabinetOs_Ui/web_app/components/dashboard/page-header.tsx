import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type DashboardPageHeaderProps = {
  eyebrow: string;
  title: string;
  description?: string;
  /** Icone represented dans un pastille, alignee avec le titre. */
  icon?: LucideIcon;
  /** Date lisible, affichee sous forme de pastille discrète. */
  dateLabel?: string;
  actions?: React.ReactNode;
  className?: string;
};

/**
 * En-tete commun a tous les espaces du tableau de bord. Il garantit la meme
 * hierarchie typographique et le meme rythme visuel, quel que soit le role.
 */
export function DashboardPageHeader({
  eyebrow,
  title,
  description,
  icon: Icon,
  dateLabel,
  actions,
  className,
}: DashboardPageHeaderProps) {
  return (
    <header
      className={cn(
        "medical-page-header flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between",
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-4">
        {Icon ? (
          <span
            aria-hidden
            className="mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-medos-teal/15 bg-medos-frost text-medos-teal shadow-sm shadow-medos-teal/5"
          >
            <Icon className="h-5 w-5" />
          </span>
        ) : null}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-medos-teal">
              <span className="h-1.5 w-1.5 rounded-full bg-medos-cyan" aria-hidden />
              {eyebrow}
            </p>
            {dateLabel ? (
              <span className="hidden rounded-full bg-medos-mist px-2.5 py-1 text-xs capitalize text-medos-slate sm:inline">
                {dateLabel}
              </span>
            ) : null}
          </div>
          <h1 className="mt-1.5 text-[26px] font-semibold tracking-tight text-medos-navy sm:text-3xl sm:leading-tight">
            {title}
          </h1>
          {description ? (
            <p className="medos-text-balance mt-1.5 max-w-2xl text-sm leading-relaxed text-medos-slate">
              {description}
            </p>
          ) : null}
        </div>
      </div>

      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}
