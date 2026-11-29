import type { LucideIcon } from "lucide-react";
import { AlertCircle, Inbox, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function DashboardLoadingState({
  label = "Chargement des données…",
}: {
  label?: string;
}) {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-medos-line bg-card p-5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="medos-skeleton h-3 w-24 rounded-full" />
              <div className="medos-skeleton h-9 w-9 rounded-lg" />
            </div>
            <div className="medos-skeleton mt-5 h-8 w-20 rounded-lg" />
            <div className="medos-skeleton mt-4 h-3 w-32 rounded-full" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
        <div className="h-80 rounded-2xl border border-medos-line bg-card p-5 shadow-sm">
          <div className="medos-skeleton h-4 w-40 rounded-full" />
          <div className="medos-skeleton h-3 w-56 rounded-full" />
          <div className="medos-skeleton mt-10 h-52 w-full rounded-xl" />
        </div>
        <div className="h-80 rounded-2xl border border-medos-line bg-card p-5 shadow-sm">
          <div className="medos-skeleton h-4 w-32 rounded-full" />
          <div className="medos-skeleton mt-6 h-40 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function DashboardErrorState({
  message,
  onRetry,
  title = "Données indisponibles",
}: {
  message: string;
  onRetry: () => void;
  title?: string;
}) {
  return (
    <Card className="border-medos-danger/25 bg-medos-danger-soft/40 shadow-none">
      <CardContent className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-medos-danger-soft text-medos-danger">
            <AlertCircle className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-medos-navy">{title}</h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-medos-slate">
              {message}
            </p>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={onRetry} className="shrink-0">
          <RefreshCw className="h-4 w-4" aria-hidden />
          Réessayer
        </Button>
      </CardContent>
    </Card>
  );
}

export function DashboardEmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
}) {
  return (
    <Card className="border-dashed shadow-none">
      <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost text-medos-teal">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <h2 className="mt-4 text-base font-semibold text-medos-navy">{title}</h2>
        <p className="medos-text-balance mt-1.5 max-w-md text-sm leading-relaxed text-medos-slate">
          {description}
        </p>
        {action ? <div className="mt-5">{action}</div> : null}
      </CardContent>
    </Card>
  );
}
