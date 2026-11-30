"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  Building2,
  RotateCw,
  ShieldOff,
  Stethoscope,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import {
  activateMedecinAccount,
  deactivateMedecinAccount,
  getMedecinsDeMonCabinet,
} from "@/modules/secretaire/service/medecin.api";
import type { Medecin } from "@/modules/admin/schema/types";

type LoadPhase = "loading" | "ready" | "refreshing";

type ToggleTarget = {
  medecin: Medecin;
  nextActive: boolean;
};

function fullName(medecin: Medecin): string {
  return `Dr ${medecin.prenom} ${medecin.nom}`;
}

function AccountStatusBadge({ medecin }: { medecin: Medecin }) {
  if (!medecin.hasAccount) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500">
        Aucun compte
      </span>
    );
  }
  if (medecin.accountActive) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
        <BadgeCheck className="h-3.5 w-3.5" />
        Actif
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
      <ShieldOff className="h-3.5 w-3.5" />
      Désactivé
    </span>
  );
}

export function MedecinsManagerSecretaire() {
  const [medecins, setMedecins] = useState<Medecin[]>([]);
  const [phase, setPhase] = useState<LoadPhase>("loading");
  const [hasError, setHasError] = useState(false);
  const [cabinetNom, setCabinetNom] = useState<string | null>(null);
  const [toggleTarget, setToggleTarget] = useState<ToggleTarget | null>(null);
  const [isToggling, setIsToggling] = useState(false);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const headerCheckboxRef = useRef<HTMLInputElement>(null);

  const allSelected =
    medecins.length > 0 && selectedIds.size === medecins.length;
  const someSelected = selectedIds.size > 0 && !allSelected;

  useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  const toggleAll = useCallback(() => {
    setSelectedIds((current) =>
      medecins.length > 0 && current.size === medecins.length
        ? new Set()
        : new Set(medecins.map((medecin) => medecin.id))
    );
  }, [medecins]);

  const toggleSelected = useCallback((id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => setSelectedIds(new Set()), []);

  useEffect(() => {
    let cancelled = false;
    getMedecinsDeMonCabinet()
      .then((data) => {
        if (!cancelled) {
          setMedecins(data);
          setSelectedIds(new Set());
          setCabinetNom(data[0]?.cabinetNom ?? null);
          setHasError(false);
          setPhase("ready");
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setHasError(true);
          setPhase("ready");
          toast.error(
            extractApiErrorMessage(
              error,
              "Impossible de charger les médecins de votre cabinet."
            )
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const reloadMedecins = useCallback(async () => {
    setPhase("refreshing");
    try {
      const data = await getMedecinsDeMonCabinet();
      setMedecins(data);
      setSelectedIds(new Set());
      setCabinetNom(data[0]?.cabinetNom ?? null);
      setHasError(false);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible de charger les médecins de votre cabinet."
        )
      );
    } finally {
      setPhase("ready");
    }
  }, []);

  const requestToggleAccount = useCallback((medecin: Medecin) => {
    if (!medecin.hasAccount) return;
    setToggleTarget({
      medecin,
      nextActive: !medecin.accountActive,
    });
  }, []);

  const handleToggleConfirm = async () => {
    const target = toggleTarget;
    if (!target) return;
    const { medecin, nextActive } = target;

    setIsToggling(true);
    try {
      if (nextActive) {
        await activateMedecinAccount(medecin.id);
      } else {
        await deactivateMedecinAccount(medecin.id);
      }
      toast.success(
        nextActive
          ? `Compte de ${fullName(medecin)} activé.`
          : `Compte de ${fullName(medecin)} désactivé.`
      );
      setToggleTarget(null);
      await reloadMedecins();
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          nextActive
            ? "Impossible d'activer le compte de ce médecin."
            : "Impossible de désactiver le compte de ce médecin."
        )
      );
      await reloadMedecins();
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-medos-teal">
            {cabinetNom
              ? `Cabinet : ${cabinetNom}`
              : "Comptes des médecins"}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-medos-navy sm:text-3xl">
            Médecins
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-medos-slate">
            Consultez les médecins du cabinet et activez ou désactivez leur
            compte d&apos;accès à l&apos;espace médecin.
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => void reloadMedecins()}
          disabled={phase === "refreshing"}
        >
          <RotateCw
            className={
              phase === "refreshing" ? "h-4 w-4 animate-spin" : "h-4 w-4"
            }
          />
          Actualiser
        </Button>
      </div>

      {phase === "loading" ? (
        <div className="h-64 animate-pulse rounded-2xl border border-medos-line bg-white" />
      ) : hasError && medecins.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
            <Building2 className="h-5 w-5 text-medos-teal" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-medos-navy">
            Impossible de charger les médecins
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-medos-slate">
            Votre profil ne semble relié à aucun cabinet, ou le backend est
            indisponible. Réessayez.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-5"
            onClick={() => void reloadMedecins()}
            disabled={phase === "refreshing"}
          >
            Réessayer
          </Button>
        </div>
      ) : medecins.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
            <Stethoscope className="h-5 w-5 text-medos-teal" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-medos-navy">
            Aucun médecin dans votre cabinet
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-medos-slate">
            Les médecins ajoutés par l&apos;administration de votre cabinet
            apparaîtront ici.
          </p>
        </div>
      ) : (
        <section className="medical-directory rounded-2xl border border-medos-line bg-card shadow-sm">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-medos-line px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-medos-navy">
                Liste des médecins
              </h2>
              <p className="text-xs text-medos-slate">
                {selectedIds.size > 0
                  ? `${selectedIds.size} sélectionné${
                      selectedIds.size > 1 ? "s" : ""
                    } sur ${medecins.length}`
                  : `${medecins.length} ${
                      medecins.length > 1
                        ? "médecins enregistrés"
                        : "médecin enregistré"
                    }`}
              </p>
            </div>
            {selectedIds.size > 0 && (
              <Button size="sm" variant="secondary" onClick={clearSelection}>
                <X className="h-4 w-4" />
                Désélectionner
              </Button>
            )}
          </header>
          <div className="overflow-x-auto">
            <table className="medos-data-table medical-doctors-table w-full min-w-[1000px] table-fixed text-left text-sm">
              <colgroup>
                <col style={{ width: "40px" }} />
                <col style={{ width: "25%" }} />
                <col style={{ width: "18%" }} />
                <col style={{ width: "100px" }} />
                <col />
                <col style={{ width: "96px" }} />
                <col style={{ width: "148px" }} />
              </colgroup>
              <thead>
                <tr className="bg-medos-mist/40 text-xs uppercase tracking-wide text-medos-slate">
                  <th className="w-12 px-4 py-3">
                    <input
                      ref={headerCheckboxRef}
                      type="checkbox"
                      aria-label="Tout sélectionner"
                      className="h-4 w-4 rounded border-medos-line text-medos-teal focus:ring-medos-teal"
                      checked={allSelected}
                      onChange={toggleAll}
                    />
                  </th>
                  <th className="px-5 py-3 font-semibold">Médecin</th>
                  <th className="px-5 py-3 font-semibold">Spécialité</th>
                  <th className="px-5 py-3 font-semibold">N° d&apos;ordre</th>
                  <th className="px-5 py-3 font-semibold">Email du compte</th>
                  <th className="px-5 py-3 font-semibold">Statut</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {medecins.map((medecin) => {
                  const isSelected = selectedIds.has(medecin.id);
                  return (
                    <tr
                      key={medecin.id}
                      aria-selected={isSelected}
                      className={`transition-colors ${
                        isSelected
                          ? "bg-medos-frost/70"
                          : "odd:bg-medos-mist/40 hover:bg-medos-frost/60"
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          aria-label={`Sélectionner ${fullName(medecin)}`}
                          className="h-4 w-4 rounded border-medos-line text-medos-teal focus:ring-medos-teal"
                          checked={isSelected}
                          onChange={() => toggleSelected(medecin.id)}
                        />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={medecin.photoUrl}
                            alt={fullName(medecin)}
                            fallback={`${medecin.prenom.charAt(0)}${medecin.nom.charAt(0)}`.toUpperCase()}
                          />
                          <span className="font-semibold text-medos-navy">
                            {fullName(medecin)}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-medos-slate">
                        {medecin.specialite}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-medos-ink">
                        {medecin.numeroOrder}
                      </td>
                      <td className="px-5 py-3.5 text-medos-slate">
                        {medecin.email ?? "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <AccountStatusBadge medecin={medecin} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {medecin.hasAccount ? (
                          <span className="inline-flex items-center gap-2">
                            <Button
                              size="sm"
                              variant={
                                medecin.accountActive ? "secondary" : "primary"
                              }
                              onClick={() => requestToggleAccount(medecin)}
                            >
                              {medecin.accountActive ? "Désactiver" : "Activer"}
                            </Button>
                          </span>
                        ) : (
                          <span className="text-xs text-medos-slate">
                            Aucun compte à gérer
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ConfirmDialog
        open={toggleTarget !== null}
        onClose={isToggling ? () => {} : () => setToggleTarget(null)}
        onConfirm={() => void handleToggleConfirm()}
        tone={toggleTarget?.nextActive ? "primary" : "danger"}
        title={
          toggleTarget?.nextActive
            ? "Activer le compte ?"
            : "Désactiver le compte ?"
        }
        description={
          toggleTarget ? (
            toggleTarget.nextActive ? (
              <>
                Voulez-vous activer le compte de{" "}
                <span className="font-semibold text-medos-navy">
                  {fullName(toggleTarget.medecin)}
                </span>{" "}
                ?
                <br />
                Le médecin pourra à nouveau se connecter à son espace avec ses
                identifiants.
              </>
            ) : (
              <>
                Voulez-vous vraiment désactiver le compte de{" "}
                <span className="font-semibold text-medos-navy">
                  {fullName(toggleTarget.medecin)}
                </span>{" "}
                ?
                <br />
                Le médecin ne pourra plus se connecter à son espace.
              </>
            )
          ) : undefined
        }
        confirmLabel={
          isToggling
            ? "Traitement…"
            : toggleTarget?.nextActive
              ? "Activer"
              : "Désactiver"
        }
        isPending={isToggling}
      />
    </div>
  );
}