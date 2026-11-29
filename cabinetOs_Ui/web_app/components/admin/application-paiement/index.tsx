"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  Check,
  CreditCard,
  FileText,
  Loader2,
  RotateCw,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  annulerAbonnement,
  activerAbonnementGratuit,
  changerPlan,
  getAbonnement,
  getPaiements,
  getPlans,
  getQuotaUsage,
  periodeParDefaut,
  reactiverAbonnement,
} from "@/modules/abonnement/service/abonnement.api";
import {
  abonnementStatusLabel,
  isIllimite,
  paiementStatusLabel,
  periodeLabel,
  type Abonnement,
  type Paiement,
  type Periode,
  type PlanAbonnement,
  type QuotaUsage,
  type StatutAbonnement,
  type StatutPaiement,
} from "@/modules/abonnement/schema/types";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import { useSelectedCabinet } from "@/components/admin/use-selected-cabinet";
import { cn } from "@/lib/utils";

type Phase = "loading" | "ready" | "refreshing";

const statusAbonnementStyle: Record<StatutAbonnement, string> = {
  ACTIF: "bg-emerald-50 text-emerald-700",
  SUSPENDU: "bg-amber-50 text-amber-700",
  ANNULE: "bg-red-50 text-red-600",
  EXPIRE: "bg-slate-100 text-slate-600",
};

const statusPayementStyle: Record<StatutPaiement, string> = {
  PAYE: "bg-emerald-50 text-emerald-700",
  EN_ATTENTE: "bg-amber-50 text-amber-700",
  ECHEC: "bg-red-50 text-red-600",
  REMBOURSE: "bg-cyan-50 text-cyan-700",
};

const formatMoney = (value: number, devise: string) =>
  `${value.toLocaleString("fr-FR")} ${devise}`;
const formatDate = (date: string | null) =>
  date
    ? new Date(date).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "—";
const formatLimit = (limit: number) =>
  isIllimite(limit) ? "Illimité" : limit.toLocaleString("fr-FR");

function StatusAbonnementBadge({ status }: { status: StatutAbonnement }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        statusAbonnementStyle[status]
      )}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      {abonnementStatusLabel(status)}
    </span>
  );
}

function StatusPayementBadge({ status }: { status: StatutPaiement }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        statusPayementStyle[status]
      )}
    >
      {paiementStatusLabel(status)}
    </span>
  );
}

function UsageBar({
  label,
  used,
  limit,
}: {
  label: string;
  used: number;
  limit: number;
}) {
  const percent = isIllimite(limit)
    ? 0
    : Math.min(100, Math.round((used / limit) * 100));
  return (
    <li>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-medos-ink">{label}</span>
        <span className="text-xs text-medos-slate">
          {used.toLocaleString("fr-FR")} / {formatLimit(limit)}
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-medos-frost">
        {!isIllimite(limit) && (
          <div
            className={cn(
              "h-full rounded-full transition-all",
              percent >= 90 ? "bg-amber-500" : "bg-medos-teal"
            )}
            style={{ width: `${percent}%` }}
          />
        )}
      </div>
    </li>
  );
}

function SubscriptionCard({
  abonnement,
  devise,
  onAnnuler,
  onReactiver,
  isSubmitting,
}: {
  abonnement: Abonnement;
  devise: string;
  onAnnuler: () => void;
  onReactiver: () => void;
  isSubmitting: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Mon abonnement</CardTitle>
          <CardDescription>
            Détails de votre abonnement en cours
          </CardDescription>
        </div>
        <StatusAbonnementBadge status={abonnement.status} />
      </CardHeader>
      <dl className="mt-5 divide-y divide-medos-line/60 border-t border-medos-line px-5 pb-5 text-sm">
        {[
          { label: "Plan", value: abonnement.planNom },
          {
            label: "Prix",
            value: `${formatMoney(abonnement.montant, devise)} / mois`,
          },
          { label: "Début de l'abonnement", value: formatDate(abonnement.dateDebut) },
          { label: "Fin de période", value: formatDate(abonnement.dateFin) },
          {
            label: "Prochaine facturation",
            value: formatDate(abonnement.prochainFacturation),
          },
        ].map((row) => (
          <div key={row.label} className="flex items-center justify-between py-3">
            <dt className="text-medos-slate">{row.label}</dt>
            <dd className="font-medium capitalize text-medos-navy">{row.value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-2 border-t border-medos-line px-5 pb-5">
        {abonnement.status === "SUSPENDU" ? (
          <Button
            variant="secondary"
            onClick={onReactiver}
            disabled={isSubmitting}
            className="mt-3"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            Réactiver mon abonnement
          </Button>
        ) : (
          <Button
            variant="secondary"
            onClick={onAnnuler}
            disabled={isSubmitting}
            className="mt-3"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            Résilier mon abonnement
          </Button>
        )}
      </div>
    </Card>
  );
}

function PaymentHistory({ payments }: { payments: Paiement[] }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Historique des paiements</CardTitle>
          <CardDescription>Vos dernières factures et leur statut</CardDescription>
        </div>
      </CardHeader>
      {payments.length === 0 ? (
        <p className="border-t border-medos-line px-5 py-8 text-center text-sm text-medos-slate">
          Aucune facture pour le moment.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-medos-line/60 border-t border-medos-line">
          {payments.map((payment) => (
            <li
              key={payment.id}
              className="flex flex-col gap-2 px-5 py-3.5 transition-colors hover:bg-medos-frost/50 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-medos-frost text-medos-teal">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-medos-ink">
                    Abonnement
                    {payment.stripePaymentId
                      ? ` · ${payment.stripePaymentId}`
                      : ""}
                  </p>
                  <p className="text-xs text-medos-slate">
                    {formatDate(payment.datePaiement)}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <span className="text-sm font-semibold tabular-nums text-medos-navy">
                  {formatMoney(payment.montant, payment.devis ?? "MAD")}
                </span>
                <StatusPayementBadge status={payment.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function PlanCard({
  plan,
  isCurrent,
  devise,
  onChoisir,
  pendingPlanId,
}: {
  plan: PlanAbonnement;
  isCurrent: boolean;
  devise: string;
  onChoisir: (plan: PlanAbonnement, periode: Periode) => void;
  pendingPlanId: string | null;
}) {
  const [periode, setPeriode] = useState<Periode>(
    periodeParDefaut(plan.prixAnnuel)
  );
  const isPending = pendingPlanId === plan.id;
  const prix = periode === "ANNUEL" ? plan.prixAnnuel : plan.prixMensuel;
  const fonctionnalites = (plan.fonctionnalites ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <article
      className={cn(
        "relative flex flex-col rounded-xl border bg-white p-5 shadow-sm transition-all duration-200",
        isCurrent
          ? "border-medos-teal ring-1 ring-medos-teal/40"
          : "border-medos-line hover:border-medos-teal/40 hover:shadow-md"
      )}
    >
      {isCurrent && (
        <span className="absolute -top-2.5 left-5 inline-flex items-center gap-1 rounded-full bg-medos-teal px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
          <Check className="h-3 w-3" />
          Plan actuel
        </span>
      )}
      <h4 className="text-base font-bold text-medos-navy">{plan.name}</h4>
      <p className="mt-1 text-xs leading-relaxed text-medos-slate">
        {plan.description}
      </p>

      <div
        role="radiogroup"
        aria-label={`Période de facturation du plan ${plan.name}`}
        className="mt-4 flex w-fit rounded-lg border border-medos-line p-0.5"
      >
        {(["MENSUEL", "ANNUEL"] as Periode[]).map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={periode === value}
            onClick={() => setPeriode(value)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-semibold transition-colors",
              periode === value
                ? "bg-medos-teal text-white"
                : "text-medos-slate hover:text-medos-navy"
            )}
          >
            {periodeLabel(value)}
          </button>
        ))}
      </div>

      <p className="mt-4">
        <span className="text-2xl font-bold tracking-tight text-medos-navy">
          {formatMoney(prix, devise)}
        </span>
        <span className="text-sm text-medos-slate">
          {" "}
          /{periode === "ANNUEL" ? "an" : "mois"}
        </span>
      </p>
      <ul className="mt-4 space-y-2">
        {fonctionnalites.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-medos-ink">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-medos-teal" />
            {feature}
          </li>
        ))}
      </ul>
      <Button
        variant={isCurrent ? "secondary" : "primary"}
        className="mt-5 w-full"
        disabled={!plan.actif || isPending}
        onClick={() => onChoisir(plan, periode)}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : null}
        {isCurrent ? "Plan en cours" : "Choisir ce plan"}
      </Button>
    </article>
  );
}

export function ApplicationPaiement() {
  const cabinet = useSelectedCabinet();
  const cabinetId = cabinet?.id ?? null;

  const [abonnement, setAbonnement] = useState<Abonnement | null>(null);
  const [paiements, setPaiements] = useState<Paiement[]>([]);
  const [plans, setPlans] = useState<PlanAbonnement[]>([]);
  const [quota, setQuota] = useState<QuotaUsage | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [loadedCabinetId, setLoadedCabinetId] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingPlanId, setPendingPlanId] = useState<string | null>(null);

  const isLoading =
    phase === "loading" ||
    (cabinetId !== null && loadedCabinetId !== cabinetId);

  useEffect(() => {
    if (!cabinetId) return;
    let cancelled = false;
    fetchPaiementSnapshot(cabinetId)
      .then((snapshot) => {
        if (cancelled) return;
        setPlans(snapshot.plans);
        setAbonnement(snapshot.abonnement);
        setPaiements(snapshot.paiements);
        setQuota(snapshot.quota);
        setHasError(false);
      })
      .catch(() => {
        if (!cancelled) setHasError(true);
      })
      .finally(() => {
        if (!cancelled) {
          setLoadedCabinetId(cabinetId);
          setPhase("ready");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [cabinetId]);

  const handleRefresh = useCallback(async () => {
    if (!cabinetId) return;
    setPhase("refreshing");
    try {
      const snapshot = await fetchPaiementSnapshot(cabinetId);
      setPlans(snapshot.plans);
      setAbonnement(snapshot.abonnement);
      setPaiements(snapshot.paiements);
      setQuota(snapshot.quota);
      setHasError(false);
    } catch {
      setHasError(true);
    } finally {
      setPhase("ready");
    }
  }, [cabinetId]);

  const handleActiverGratuit = async () => {
    if (!cabinetId) return;
    setIsSubmitting(true);
    try {
      const data = await activerAbonnementGratuit(cabinetId);
      setAbonnement(data);
      toast.success("Votre abonnement gratuit a été activé.");
      await handleRefresh();
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible d'activer l'abonnement gratuit."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChoisirPlan = async (
    plan: PlanAbonnement,
    periode: Periode
  ) => {
    if (!cabinetId) return;
    setPendingPlanId(plan.id);
    try {
      const data = await changerPlan(cabinetId, { planId: plan.id, periode });
      setAbonnement(data);
      toast.success(`Vous êtes désormais sur le plan ${plan.name}.`);
      await handleRefresh();
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Impossible de changer de plan.")
      );
    } finally {
      setPendingPlanId(null);
    }
  };

  const handleAnnuler = async () => {
    if (!cabinetId || !abonnement) return;
    setIsSubmitting(true);
    try {
      const data = await annulerAbonnement(cabinetId);
      setAbonnement((current) =>
        current ? { ...current, status: "ANNULE" } : current
      );
      toast.success(data.message);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Impossible de résilier l'abonnement.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReactiver = async () => {
    if (!cabinetId) return;
    setIsSubmitting(true);
    try {
      const data = await reactiverAbonnement(cabinetId);
      setAbonnement(data);
      toast.success("Votre abonnement a été réactivé.");
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Impossible de réactiver l'abonnement.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-72 animate-pulse rounded-lg bg-medos-line/60" />
        <div className="h-64 animate-pulse rounded-2xl border border-medos-line bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-medos-teal">
            Abonnement &amp; facturation
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-medos-navy sm:text-3xl">
            Paiement de l&apos;application
          </h1>
          <p className="mt-1.5 text-sm text-medos-slate">
            Gérez l&apos;abonnement de <span className="font-semibold text-medos-navy">{cabinet?.nom ?? "votre cabinet"}</span>, vos quotas et vos factures.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleRefresh}
          disabled={phase === "refreshing" || !cabinetId}
        >
          <RotateCw
            className={cn("h-4 w-4", phase === "refreshing" && "animate-spin")}
          />
          Actualiser
        </Button>
      </div>

      {!cabinetId ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
            <CreditCard className="h-5 w-5 text-medos-teal" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-medos-navy">
            Sélectionnez un cabinet
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-medos-slate">
            Choisissez le cabinet dont vous souhaitez gérer l&apos;abonnement
            pour afficher son plan et ses factures.
          </p>
        </div>
      ) : hasError ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50">
            <TriangleAlert className="h-5 w-5 text-red-500" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-medos-navy">
            Impossible de charger votre abonnement
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-medos-slate">
            Vérifiez votre session puis réessayez. Si le problème persiste,
            contactez le support.
          </p>
          <Button variant="secondary" onClick={handleRefresh} className="mt-5">
            <RotateCw className="h-4 w-4" />
            Réessayer
          </Button>
        </div>
      ) : !abonnement ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
            <Sparkles className="h-5 w-5 text-medos-teal" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-medos-navy">
            Aucun abonnement actif
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-medos-slate">
            Activez l&apos;abonnement gratuit pour commencer à utiliser
            l&apos;application, ou choisissez un plan payant ci-dessous.
          </p>
          <Button onClick={handleActiverGratuit} disabled={isSubmitting} className="mt-5">
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Activer le plan gratuit
          </Button>
        </div>
      ) : (
        <>
          <div className="rounded-xl bg-medos-navy p-6 text-white shadow-sm">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-cyan-300" />
                  <StatusAbonnementBadge status={abonnement.status} />
                </div>
                <h2 className="mt-3 text-xl font-bold">
                  Plan {abonnement.planNom}
                </h2>
                <p className="mt-1 text-sm text-cyan-100/80">
                  {abonnement.prochainFacturation
                    ? `Prochaine facturation le ${formatDate(
                        abonnement.prochainFacturation
                      )} — ${formatMoney(
                        abonnement.montant,
                        abonnement.devise
                      )}`
                    : "Aucun renouvellement programmé"}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <SubscriptionCard
                abonnement={abonnement}
                devise={abonnement.devise}
                onAnnuler={handleAnnuler}
                onReactiver={handleReactiver}
                isSubmitting={isSubmitting}
              />
              <PaymentHistory payments={paiements} />
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Utilisation de votre plan</CardTitle>
                    <CardDescription>
                      Consommation du plan {abonnement.planNom}
                    </CardDescription>
                  </div>
                </CardHeader>
                {quota && quota.lignes.length > 0 ? (
                  <ul className="mt-4 space-y-4 border-t border-medos-line px-5 pb-5 pt-4">
                    {quota.lignes.map((ligne) => (
                      <UsageBar
                        key={ligne.code}
                        label={ligne.libelle}
                        used={ligne.utilise}
                        limit={ligne.limite}
                      />
                    ))}
                  </ul>
                ) : (
                  <p className="border-t border-medos-line px-5 py-8 text-center text-sm text-medos-slate">
                    Quotas indisponibles pour le moment.
                  </p>
                )}
              </Card>
            </div>
          </div>
        </>
      )}

      {plans.length > 0 && (
        <Card className="scroll-mt-24">
          <CardHeader className="items-end">
            <div>
              <CardTitle className="text-base">Changer de plan</CardTitle>
              <CardDescription>
                Comparez nos formules — le prix est proratisé au prochain cycle.
              </CardDescription>
            </div>
            <CalendarClock className="h-5 w-5 text-medos-slate" />
          </CardHeader>
          <div className="mt-5 grid gap-6 border-t border-medos-line px-5 pb-6 pt-6 md:grid-cols-3">
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                isCurrent={plan.code === abonnement?.planCode}
                devise={abonnement?.devise ?? "MAD"}
                onChoisir={handleChoisirPlan}
                pendingPlanId={pendingPlanId}
              />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function axiosIsNotFound(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    (error as { response?: { status?: number } }).response?.status === 404
  );
}

type PaiementSnapshot = {
  plans: PlanAbonnement[];
  abonnement: Abonnement | null;
  paiements: Paiement[];
  quota: QuotaUsage | null;
};

/**
 * Un 404 sur l'abonnement signifie « cabinet sans abonnement » : ce n'est pas
 * une erreur, l'écran affiche alors l'invitation à activer le plan gratuit.
 */
async function fetchPaiementSnapshot(
  cabinetId: string
): Promise<PaiementSnapshot> {
  const plans = await getPlans().catch(() => [] as PlanAbonnement[]);

  try {
    const [abonnement, paiements, quota] = await Promise.all([
      getAbonnement(cabinetId),
      getPaiements(cabinetId),
      getQuotaUsage(cabinetId).catch(() => null),
    ]);
    return { plans, abonnement, paiements, quota };
  } catch (error) {
    if (axiosIsNotFound(error)) {
      return { plans, abonnement: null, paiements: [], quota: null };
    }
    throw error;
  }
}
