"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  CreditCard,
  MapPin,
  PlayCircle,
  Stethoscope,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import {
  activerSuperAdminCabinet,
  getSuperAdminCabinetDetail,
  suspendreSuperAdminCabinet,
} from "@/modules/admin/service/super-admin.api";
import {
  statutCabinetLabel,
  type SuperAdminCabinetDetail,
} from "@/modules/admin/schema/types";
import {
  abonnementStatusLabel,
  isIllimite,
  paiementStatusLabel,
} from "@/modules/abonnement/schema/types";

const NOMBRE_FORMAT = new Intl.NumberFormat("fr-FR");

const MONTANT_FORMAT = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 2,
});

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-medos-line/60 py-2.5 last:border-0">
      <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-medos-slate">
        {label}
      </span>
      <span className="min-w-0 break-words text-right text-sm font-medium text-medos-ink">
        {value ?? "—"}
      </span>
    </div>
  );
}

function Panel({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={
        className ??
        "rounded-2xl border border-medos-line bg-white shadow-sm"
      }
    >
      <header className="border-b border-medos-line px-5 py-4">
        <h2 className="text-base font-bold text-medos-navy">{title}</h2>
      </header>
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}

export function SuperAdminCabinetDetailView({ cabinetId }: { cabinetId: string }) {
  const [detail, setDetail] = useState<SuperAdminCabinetDetail | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState<"activer" | "suspendre" | null>(
    null
  );
  const [isMutating, setIsMutating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getSuperAdminCabinetDetail(cabinetId)
      .then((data) => {
        if (cancelled) return;
        setDetail(data);
        setHasError(false);
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(
          extractApiErrorMessage(error, "Impossible de charger ce cabinet.")
        );
        setHasError(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cabinetId]);

  const handleConfirmAction = async () => {
    if (!pendingAction || !detail) return;

    setIsMutating(true);
    try {
      const action = pendingAction;
      const updated =
        action === "activer"
          ? await activerSuperAdminCabinet(detail.cabinet.id)
          : await suspendreSuperAdminCabinet(detail.cabinet.id);

      setDetail({ ...detail, cabinet: updated, statut: updated.status });
      toast.success(
        action === "activer"
          ? `Le cabinet « ${updated.nom} » est désormais actif.`
          : `Le cabinet « ${updated.nom} » a été suspendu.`
      );
      setPendingAction(null);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible de modifier le statut de ce cabinet."
        )
      );
    } finally {
      setIsMutating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-2xl border border-medos-line bg-white" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-2xl border border-medos-line bg-white" />
          <div className="h-64 animate-pulse rounded-2xl border border-medos-line bg-white" />
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50">
          <Ban className="h-5 w-5 text-rose-500" />
        </span>
        <h2 className="mt-4 text-lg font-bold text-medos-navy">
          Cabinet introuvable
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-medos-slate">
          {hasError
            ? "Ce cabinet n'existe pas ou a été supprimé de la plateforme."
            : "Aucune donnée disponible pour ce cabinet."}
        </p>
        <Button href="/super-admin/cabinets" className="mt-5">
          <ArrowLeft className="h-4 w-4" />
          Retour à la liste
        </Button>
      </div>
    );
  }

  const { cabinet } = detail;
  const actif = cabinet.status === "ACTIF";
  const coordonnees =
    detail.latitude != null && detail.longitude != null
      ? `${detail.latitude}, ${detail.longitude}`
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button href="/super-admin/cabinets" variant="secondary" size="sm">
          <ArrowLeft className="h-4 w-4" />
          Tous les cabinets
        </Button>
        {actif ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setPendingAction("suspendre")}
            disabled={isMutating}
          >
            <Ban className="h-4 w-4" />
            Suspendre le cabinet
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={() => setPendingAction("activer")}
            disabled={isMutating}
          >
            <PlayCircle className="h-4 w-4" />
            Activer le cabinet
          </Button>
        )}
      </div>

      <section className="rounded-2xl border border-medos-line bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-medos-navy">
                {cabinet.nom}
              </h1>
              <span
                className={
                  actif
                    ? "inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700"
                    : "inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500"
                }
              >
                {actif ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Ban className="h-3.5 w-3.5" />
                )}
                {statutCabinetLabel(cabinet.status)}
              </span>
            </div>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-medos-slate">
              <span className="flex items-center gap-1.5">
                <Stethoscope className="h-4 w-4 shrink-0" />
                {cabinet.specialite ?? "Spécialité non renseignée"}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 shrink-0" />
                {cabinet.ville ?? "Ville non renseignée"}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-6 text-center">
            <div>
              <p className="text-2xl font-bold text-medos-navy">
                {NOMBRE_FORMAT.format(cabinet.nbMedecins)}
              </p>
              <p className="text-xs text-medos-slate">Médecins</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-medos-navy">
                {NOMBRE_FORMAT.format(cabinet.nbSecretaires)}
              </p>
              <p className="text-xs text-medos-slate">Secrétaires</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Informations générales">
          <DetailRow label="Identifiant" value={cabinet.id} />
          <DetailRow label="Nom du cabinet" value={cabinet.nom} />
          <DetailRow label="Spécialité" value={cabinet.specialite} />
          <DetailRow label="Ville" value={cabinet.ville} />
          <DetailRow label="Localisation" value={cabinet.localisation} />
          <DetailRow label="Coordonnées GPS" value={coordonnees} />
          <DetailRow label="Inscrit le" value={formatDateTime(cabinet.createdAt)} />
        </Panel>

        <Panel title="Administrateur du cabinet">
          <DetailRow label="Nom" value={cabinet.adminNom} />
          <DetailRow label="Email" value={cabinet.adminEmail} />
          <DetailRow label="Médecin référent" value={detail.emailMedecin} />
          <DetailRow
            label="Statut du cabinet"
            value={statutCabinetLabel(detail.statut)}
          />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={`Médecins (${detail.medecins.length})`}>
          {detail.medecins.length === 0 ? (
            <p className="py-6 text-center text-sm text-medos-slate">
              Aucun médecin rattaché à ce cabinet.
            </p>
          ) : (
            <ul className="divide-y divide-medos-line/60">
              {detail.medecins.map((medecin) => (
                <li key={medecin.id} className="flex items-center gap-3 py-3">
                  <Avatar
                    src={medecin.photoUrl}
                    alt={`${medecin.prenom} ${medecin.nom}`}
                    fallback={`${medecin.prenom.charAt(0)}${medecin.nom.charAt(0)}`.toUpperCase()}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-medos-navy">
                      {medecin.prenom} {medecin.nom}
                    </p>
                    <p className="truncate text-xs text-medos-slate">
                      {medecin.specialite ?? "—"}
                      {medecin.email ? ` · ${medecin.email}` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title={`Secrétaires (${detail.secretaires.length})`}>
          {detail.secretaires.length === 0 ? (
            <p className="py-6 text-center text-sm text-medos-slate">
              Aucune secrétaire rattachée à ce cabinet.
            </p>
          ) : (
            <ul className="divide-y divide-medos-line/60">
              {detail.secretaires.map((secretaire) => (
                <li key={secretaire.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-medos-frost text-xs font-bold text-medos-teal-dark">
                    {`${secretaire.prenom.charAt(0)}${secretaire.nom.charAt(0)}`.toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-medos-navy">
                      {secretaire.prenom} {secretaire.nom}
                    </p>
                    <p className="truncate text-xs text-medos-slate">
                      {secretaire.email ?? secretaire.teliphone ?? "—"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Abonnement et quotas">
          {detail.plan ? (
            <>
              <DetailRow
                label="Plan"
                value={
                  <span className="inline-flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5 text-medos-teal" />
                    {detail.plan.name} ({detail.plan.code})
                  </span>
                }
              />
              <DetailRow
                label="Statut"
                value={
                  cabinet.abonnementStatus
                    ? abonnementStatusLabel(cabinet.abonnementStatus)
                    : "—"
                }
              />
              <DetailRow
                label="Prix mensuel"
                value={`${MONTANT_FORMAT.format(detail.plan.prixMensuel)} MAD`}
              />
              <div className="mt-4 space-y-3">
                {detail.quota?.lignes.map((ligne) => {
                  const limite = isIllimite(ligne.limite)
                    ? "Illimité"
                    : `${NOMBRE_FORMAT.format(ligne.limite)}`;
                  const ratio =
                    ligne.limite > 0
                      ? Math.min((ligne.utilise / ligne.limite) * 100, 100)
                      : 0;
                  return (
                    <div key={ligne.code}>
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-medium text-medos-ink">
                          {ligne.libelle}
                        </span>
                        <span className="text-xs text-medos-slate">
                          {NOMBRE_FORMAT.format(ligne.utilise)} / {limite}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-medos-mist">
                        <span
                          className={
                            ligne.limite > 0 && ratio >= 90
                              ? "block h-full rounded-full bg-amber-500"
                              : "block h-full rounded-full bg-medos-teal"
                          }
                          style={{ width: `${isIllimite(ligne.limite) ? 0 : ratio}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="py-6 text-center text-sm text-medos-slate">
              Ce cabinet n&apos;a pas d&apos;abonnement souscrit.
            </p>
          )}
        </Panel>

        <Panel title="Derniers paiements">
          {detail.derniersPaiements.length === 0 ? (
            <p className="py-6 text-center text-sm text-medos-slate">
              Aucun paiement enregistré pour ce cabinet.
            </p>
          ) : (
            <ul className="divide-y divide-medos-line/60">
              {detail.derniersPaiements.map((paiement) => (
                <li key={paiement.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-medos-navy">
                      <Wallet className="h-3.5 w-3.5 text-medos-teal" />
                      {MONTANT_FORMAT.format(paiement.montant)}{" "}
                      {paiement.devis ?? "MAD"}
                    </p>
                    <p className="truncate text-xs text-medos-slate">
                      {formatDateTime(paiement.datePaiement)}
                    </p>
                  </div>
                  <span
                    className={
                      paiement.status === "PAYE"
                        ? "shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
                        : "shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500"
                    }
                  >
                    {paiementStatusLabel(paiement.status)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <ConfirmDialog
        open={pendingAction !== null}
        onClose={isMutating ? () => {} : () => setPendingAction(null)}
        onConfirm={() => void handleConfirmAction()}
        tone={pendingAction === "suspendre" ? "danger" : "primary"}
        title={
          pendingAction === "suspendre"
            ? "Suspendre ce cabinet ?"
            : "Activer ce cabinet ?"
        }
        description={
          pendingAction === "suspendre" ? (
            <>
              Le cabinet{" "}
              <span className="font-semibold text-medos-navy">{cabinet.nom}</span>{" "}
              passera en statut inactif. Son équipe verra ses accès limités.
            </>
          ) : (
            <>
              Le cabinet{" "}
              <span className="font-semibold text-medos-navy">{cabinet.nom}</span>{" "}
              retrouvera un accès complet à ses services.
            </>
          )
        }
        confirmLabel={pendingAction === "suspendre" ? "Suspendre" : "Activer"}
        isPending={isMutating}
      />
    </div>
  );
}
