import type { ReactNode } from "react";
import { Database } from "lucide-react";

type DashboardInfoStripProps = {
  children: ReactNode;
  action?: ReactNode;
};

/**
 * Bandeau discret pour rappeler que les chiffres affichés proviennent du
 * backend. Partagé par les tableaux de bord admin, médecin et secrétaire.
 */
export function DashboardInfoStrip({
  children,
  action,
}: DashboardInfoStripProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-medos-line/80 bg-medos-mist/50 px-4 py-3">
      <p className="inline-flex items-start gap-2.5 text-xs leading-relaxed text-medos-slate">
        <span
          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-medos-frost text-medos-teal"
          aria-hidden
        >
          <Database className="h-3.5 w-3.5" />
        </span>
        <span className="min-w-0">{children}</span>
      </p>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
