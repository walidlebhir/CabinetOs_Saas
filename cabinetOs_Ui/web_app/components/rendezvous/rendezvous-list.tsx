"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarCheck,
  CalendarClock,
  CalendarX2,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Undo2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { CreneauPicker } from "@/components/rendezvous/creneau-picker";
import { SecretaireCreatePanel } from "@/components/rendezvous/secretaire-create-panel";
import { Button } from "@/components/ui/button";
import { DataPagination } from "@/components/ui/data-pagination";
import { Input } from "@/components/ui/input";
import type { Medecin, PageResponse } from "@/modules/admin/schema/types";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import {
  annulerRdv,
  annulerRdvPatient,
  confirmerRdv,
  getCreneauxDuMedecin,
  getMesRdvMedecinPage,
  getMesRdvPatientPage,
  getRdvCabinetAdminPage,
  getRdvCabinetSecretairePage,
  marquerAbsentRdv,
  modifierRdvPatient,
  remettreEnAttenteRdv,
  terminerRdv,
} from "@/modules/rendezvous/service/rendezvous.api";
import type {
  Creneau,
  Rendezvous,
  RendezvousStatus,
} from "@/modules/rendezvous/schema/types";
import { getMedecinsDeMonCabinet } from "@/modules/secretaire/service/medecin.api";

type Mode = "admin" | "medecin" | "secretaire" | "patient";

const STATUS_STYLES: Record<RendezvousStatus, string> = {
  EN_ATTENTE: "border-amber-200 bg-amber-50 text-amber-700",
  CONFIRME: "border-emerald-200 bg-emerald-50 text-emerald-700",
  ANNULE: "border-red-200 bg-red-50 text-red-600",
  TERMINE: "border-slate-200 bg-slate-100 text-slate-600",
  ABSENT: "border-violet-200 bg-violet-50 text-violet-700",
};

const STATUS_LABEL: Record<RendezvousStatus, string> = {
  EN_ATTENTE: "En attente",
  CONFIRME: "Confirmé",
  ANNULE: "Annulé",
  TERMINE: "Terminé",
  ABSENT: "Absent",
};

function formatDate(value: string): string {
  const d = new Date(`${value}T00:00:00`);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatHeure(value: string): string {
  return value?.slice(0, 5) ?? "—";
}

function sortByDate(list: Rendezvous[]): Rendezvous[] {
  return [...list].sort((a, b) =>
    `${a.dateRendezvous}${a.heureDebut}`.localeCompare(
      `${b.dateRendezvous}${b.heureDebut}`
    )
  );
}

// Indique si le créneau du rendez-vous est encore dans le futur
function estFutur(rdv: Rendezvous): boolean {
  const moment = new Date(`${rdv.dateRendezvous}T${rdv.heureDebut}`);
  return !Number.isNaN(moment.getTime()) && moment.getTime() > Date.now();
}

// Un RDV est modifiable/annulable par le patient s'il est futur et en attente ou confirmé
function estModifiableParPatient(rdv: Rendezvous): boolean {
  return (
    estFutur(rdv) && (rdv.status === "EN_ATTENTE" || rdv.status === "CONFIRME")
  );
}

export function RendezvousList({
  mode,
  cabinetId,
}: {
  mode: Mode;
  cabinetId?: string;
}) {
  const [items, setItems] = useState<Rendezvous[]>([]);
  const [pageInfo, setPageInfo] = useState<PageResponse<Rendezvous>>({
    content: [],
    page: 0,
    size: 20,
    total: 0,
    totalPages: 0,
  });
  const [phase, setPhase] = useState<"loading" | "ready" | "refreshing">(
    "loading"
  );
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  // Médecins du cabinet + filtre par médecin (espace secrétaire)
  const [medecins, setMedecins] = useState<Medecin[]>([]);
  const [medecinFiltre, setMedecinFiltre] = useState("all");
  // Ouverture du panneau de création de rendez-vous (espace secrétaire)
  const [creating, setCreating] = useState(false);
  // RDV dont le panneau de report (modification) est ouvert
  const [editingId, setEditingId] = useState<string | null>(null);
  // RDV en attente de confirmation d'annulation en ligne
  const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);

  const getPage = useCallback(
    (page: number, size: number): Promise<PageResponse<Rendezvous>> => {
      switch (mode) {
        case "admin":
          return getRdvCabinetAdminPage(cabinetId as string, page, size);
        case "medecin":
          return getMesRdvMedecinPage(page, size);
        case "secretaire":
          return getRdvCabinetSecretairePage(page, size);
        case "patient":
          return getMesRdvPatientPage(page, size);
      }
    },
    [mode, cabinetId]
  );

  useEffect(() => {
    if (mode === "admin" && !cabinetId) return;
    let cancelled = false;
    getPage(0, 20)
      .then((data) => {
        if (!cancelled) {
          setItems(sortByDate(data.content));
          setPageInfo(data);
          setError(null);
          setPhase("ready");
        }
      })
      .catch((cause) => {
        if (!cancelled) {
          setError(
            extractApiErrorMessage(cause, "Impossible de charger les rendez-vous.")
          );
          setPhase("ready");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [getPage, mode, cabinetId]);

  // Charge les médecins du cabinet (filtre + création de RDV, espace secrétaire)
  useEffect(() => {
    if (mode !== "secretaire") return;
    let cancelled = false;
    getMedecinsDeMonCabinet()
      .then((data) => {
        if (!cancelled) setMedecins(data);
      })
      .catch(() => {
        if (!cancelled) setMedecins([]);
      });
    return () => {
      cancelled = true;
    };
  }, [mode]);

  async function refresh() {
    setPhase("refreshing");
    try {
      const data = await getPage(pageInfo.page, pageInfo.size);
      setItems(sortByDate(data.content));
      setPageInfo(data);
      setError(null);
    } catch (cause) {
      setError(
        extractApiErrorMessage(cause, "Impossible de charger les rendez-vous.")
      );
      toast.error(
        extractApiErrorMessage(cause, "Impossible de charger les rendez-vous.")
      );
    } finally {
      setPhase("ready");
    }
  }

  async function handlePageChange(targetPage: number) {
    setPhase("refreshing");
    try {
      const data = await getPage(targetPage, pageInfo.size);
      setItems(sortByDate(data.content));
      setPageInfo(data);
      setError(null);
    } catch (cause) {
      setError(
        extractApiErrorMessage(cause, "Impossible de charger les rendez-vous.")
      );
    } finally {
      setPhase("ready");
    }
  }

  async function handlePageSizeChange(size: number) {
    setPhase("refreshing");
    try {
      const data = await getPage(0, size);
      setItems(sortByDate(data.content));
      setPageInfo(data);
      setError(null);
    } catch (cause) {
      setError(
        extractApiErrorMessage(cause, "Impossible de charger les rendez-vous.")
      );
    } finally {
      setPhase("ready");
    }
  }

  async function runAction(
    action: "confirmer" | "annuler" | "terminer" | "absent" | "attente",
    id: string
  ) {
    setBusyId(id);
    try {
      const fn = {
        confirmer: confirmerRdv,
        annuler: annulerRdv,
        terminer: terminerRdv,
        absent: marquerAbsentRdv,
        attente: remettreEnAttenteRdv,
      }[action];
      await fn(id);
      toast.success("Rendez-vous mis à jour.");
      await refresh();
    } catch (cause) {
      toast.error(extractApiErrorMessage(cause, "Action impossible."));
    } finally {
      setBusyId(null);
    }
  }

  // Annule un rendez-vous du patient connecté après confirmation en ligne
  async function runPatientCancel(id: string) {
    setBusyId(id);
    try {
      await annulerRdvPatient(id);
      toast.success("Rendez-vous annulé.");
      setPendingCancelId(null);
      setEditingId((current) => (current === id ? null : current));
      await refresh();
    } catch (cause) {
      toast.error(
        extractApiErrorMessage(cause, "Impossible d'annuler le rendez-vous.")
      );
    } finally {
      setBusyId(null);
    }
  }

  const showActions = mode !== "patient";

  // Liste filtrée par le médecin sélectionné (espace secrétaire)
  const visibles =
    mode === "secretaire" && medecinFiltre !== "all"
      ? items.filter((rdv) => rdv.medecinId === medecinFiltre)
      : items;

  return (
    <div className="rounded-2xl border border-medos-line bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-medos-line px-5 py-4">
        <h2 className="text-base font-bold text-medos-navy">
          {mode === "secretaire" && medecinFiltre !== "all"
            ? `${visibles.length} rendez-vous affichés`
            : `${pageInfo.total} rendez-vous`}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {/* Filtre par médecin (espace secrétaire) */}
          {mode === "secretaire" && (
            <select
              value={medecinFiltre}
              onChange={(event) => setMedecinFiltre(event.target.value)}
              aria-label="Filtrer les rendez-vous par médecin"
              className="h-9 rounded-lg border border-medos-line bg-white px-3 text-sm text-medos-navy transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40"
            >
              <option value="all">Tous les médecins</option>
              {medecins.map((medecin) => (
                <option key={medecin.id} value={medecin.id}>
                  Dr {medecin.prenom} {medecin.nom}
                </option>
              ))}
            </select>
          )}
          {/* Création d'un rendez-vous (espace secrétaire) */}
          {mode === "secretaire" && (
            <Button size="sm" onClick={() => setCreating((ouvert) => !ouvert)}>
              <Plus className="h-4 w-4" />
              Nouveau rendez-vous
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={refresh}
            disabled={phase === "refreshing"}
          >
            {phase === "refreshing" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Actualiser
          </Button>
        </div>
      </div>

      {/* Panneau de création de rendez-vous (espace secrétaire) */}
      {mode === "secretaire" && creating && (
        <div className="border-b border-medos-line bg-medos-frost/20 p-4">
          <SecretaireCreatePanel
            medecins={medecins}
            onClose={() => setCreating(false)}
            onCreated={() => {
              setCreating(false);
              void refresh();
            }}
          />
        </div>
      )}

      <div className="divide-y divide-medos-line">
        {mode === "admin" && !cabinetId ? (
          <div className="px-6 py-12 text-center text-sm text-medos-slate">
            Sélectionnez un cabinet depuis la barre en haut pour afficher ses
            rendez-vous.
          </div>
        ) : phase === "loading" ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-medos-slate">
            <Loader2 className="h-5 w-5 animate-spin text-medos-teal" />
            Chargement…
          </div>
        ) : error ? (
          <div className="px-6 py-12 text-center text-sm text-red-600">{error}</div>
        ) : visibles.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-medos-slate">
            Aucun rendez-vous.
          </div>
        ) : (
          visibles.map((rdv) => (
            <div
              key={rdv.id}
              className="flex flex-wrap items-center gap-4 px-5 py-4"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-medos-frost">
                  <CalendarCheck className="h-5 w-5 text-medos-teal" />
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-bold text-medos-navy">
                    {rdv.nomPatient ?? "Patient"}
                  </p>
                  <p className="text-xs text-medos-slate">
                    {formatDate(rdv.dateRendezvous)} · {formatHeure(rdv.heureDebut)} –{" "}
                    {formatHeure(rdv.heureFin)}
                  </p>
                </div>
              </div>

              <div className="min-w-[140px] text-xs text-medos-slate">
                <span className="block text-[10px] font-semibold uppercase tracking-wide">
                  Médecin
                </span>
                <span className="font-medium text-medos-navy">
                  {rdv.nomMedecin ?? "—"}
                </span>
              </div>

              {rdv.motif && (
                <div className="min-w-[120px] flex-1 text-xs text-medos-slate">
                  <span className="text-[10px] font-semibold uppercase tracking-wide">
                    Motif
                  </span>
                  <span className="block truncate">{rdv.motif}</span>
                </div>
              )}

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[rdv.status]}`}
              >
                {STATUS_LABEL[rdv.status]}
              </span>

              {showActions && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {rdv.status === "EN_ATTENTE" && (
                    <ActionButton
                      icon={<CheckCircle2 className="h-4 w-4" />}
                      label="Confirmer"
                      tone="success"
                      loading={busyId === rdv.id}
                      onClick={() => runAction("confirmer", rdv.id)}
                    />
                  )}
                  {(rdv.status === "EN_ATTENTE" || rdv.status === "CONFIRME") && (
                    <ActionButton
                      icon={<CalendarX2 className="h-4 w-4" />}
                      label="Annuler"
                      tone="danger"
                      loading={busyId === rdv.id}
                      onClick={() => runAction("annuler", rdv.id)}
                    />
                  )}
                  {rdv.status === "CONFIRME" && (
                    <ActionButton
                      icon={<ClipboardCheck className="h-4 w-4" />}
                      label="Terminer"
                      loading={busyId === rdv.id}
                      onClick={() => runAction("terminer", rdv.id)}
                    />
                  )}
                  {rdv.status === "CONFIRME" && (
                    <ActionButton
                      icon={<Undo2 className="h-4 w-4" />}
                      label="Absent"
                      tone="warn"
                      loading={busyId === rdv.id}
                      onClick={() => runAction("absent", rdv.id)}
                    />
                  )}
                  {(rdv.status === "ANNULE" ||
                    rdv.status === "ABSENT" ||
                    rdv.status === "TERMINE") && (
                    <ActionButton
                      icon={<RefreshCw className="h-4 w-4" />}
                      label="Remettre en attente"
                      tone="ghost"
                      loading={busyId === rdv.id}
                      onClick={() => runAction("attente", rdv.id)}
                    />
                  )}
                </div>
              )}
              {/* Actions du patient : annuler / reporter ses propres rendez-vous */}
              {mode === "patient" &&
                estModifiableParPatient(rdv) &&
                editingId !== rdv.id && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {pendingCancelId === rdv.id ? (
                      <>
                        <ActionButton
                          icon={<CalendarX2 className="h-4 w-4" />}
                          label="Confirmer l'annulation"
                          tone="danger"
                          loading={busyId === rdv.id}
                          onClick={() => runPatientCancel(rdv.id)}
                        />
                        <ActionButton
                          icon={<Undo2 className="h-4 w-4" />}
                          label="Retour"
                          tone="ghost"
                          onClick={() => setPendingCancelId(null)}
                        />
                      </>
                    ) : (
                      <>
                        <ActionButton
                          icon={<Pencil className="h-4 w-4" />}
                          label="Modifier"
                          onClick={() => {
                            setPendingCancelId(null);
                            setEditingId(rdv.id);
                          }}
                        />
                        <ActionButton
                          icon={<CalendarX2 className="h-4 w-4" />}
                          label="Annuler"
                          tone="danger"
                          onClick={() => setPendingCancelId(rdv.id)}
                        />
                      </>
                    )}
                  </div>
                )}

              {/* Panneau de report du rendez-vous sélectionné (pleine largeur sous la ligne) */}
              {editingId === rdv.id && (
                <div className="w-full">
                  <ReporterPanel
                    rdv={rdv}
                    onClose={() => setEditingId(null)}
                    onSaved={() => {
                      setEditingId(null);
                      void refresh();
                    }}
                  />
                </div>
              )}
            </div>
          ))
        )}
      </div>
      <DataPagination
        page={pageInfo}
        onPageChange={(target) => void handlePageChange(target)}
        onPageSizeChange={(size) => void handlePageSizeChange(size)}
        disabled={phase === "refreshing"}
        libelle="rendez-vous"
      />
    </div>
  );
}

function ActionButton({
  icon,
  label,
  onClick,
  loading,
  tone = "default",
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  loading?: boolean;
  tone?: "default" | "success" | "danger" | "warn" | "ghost";
}) {
  const tones: Record<string, string> = {
    default:
      "border-medos-line text-medos-navy hover:border-medos-teal/40 hover:bg-medos-frost",
    success: "border-emerald-300 text-emerald-700 hover:bg-emerald-50",
    danger: "border-red-300 text-red-600 hover:bg-red-50",
    warn: "border-violet-300 text-violet-700 hover:bg-violet-50",
    ghost: "border-medos-line text-medos-slate hover:bg-slate-50",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${tones[tone]}`}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {label}
    </button>
  );
}

// Panneau de report d'un rendez-vous : nouveau choix de date + créneau + motif
function ReporterPanel({
  rdv,
  onClose,
  onSaved,
}: {
  rdv: Rendezvous;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [date, setDate] = useState(rdv.dateRendezvous);
  const [creneaux, setCreneaux] = useState<Creneau[]>([]);
  const [loadingCreneaux, setLoadingCreneaux] = useState(true);
  const [creneauxError, setCreneauxError] = useState<string | null>(null);
  const [selection, setSelection] = useState<Creneau | null>(null);
  const [motif, setMotif] = useState(rdv.motif ?? "");
  const [saving, setSaving] = useState(false);

  // Charge les créneaux du médecin du rendez-vous à chaque changement de date
  useEffect(() => {
    let cancelled = false;
    getCreneauxDuMedecin(rdv.medecinId, date)
      .then((data) => {
        if (!cancelled) setCreneaux(data);
      })
      .catch((cause) => {
        if (!cancelled) {
          setCreneauxError(
            extractApiErrorMessage(cause, "Impossible de charger les créneaux.")
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingCreneaux(false);
      });
    return () => {
      cancelled = true;
    };
  }, [rdv.medecinId, date]);

  // Change la date cible et réinitialise la sélection / le chargement des créneaux
  function handleDateChange(nouvelleDate: string) {
    setDate(nouvelleDate);
    setSelection(null);
    setCreneauxError(null);
    setLoadingCreneaux(true);
  }

  // Enregistre le report vers le créneau sélectionné et rafraîchit la liste
  async function handleSave() {
    if (!selection) {
      toast.error("Choisissez un nouveau créneau.");
      return;
    }
    setSaving(true);
    try {
      await modifierRdvPatient(rdv.id, {
        date_rendezvous: date,
        heur_debut: selection.heureDebut,
        heur_fin: selection.heureFin,
        motif: motif.trim() ? motif.trim() : undefined,
      });
      toast.success(
        "Rendez-vous reporté. Il repasse en attente de confirmation."
      );
      onSaved();
    } catch (cause) {
      toast.error(
        extractApiErrorMessage(cause, "Impossible de reporter le rendez-vous.")
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full rounded-xl border border-medos-line bg-medos-frost/40 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-bold text-medos-navy">
          <CalendarClock className="h-4 w-4 text-medos-teal" />
          Reporter le rendez-vous
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer le panneau de report"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-medos-slate transition-colors hover:bg-white hover:text-medos-navy"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 grid gap-4 lg:grid-cols-[220px_1fr]">
        <div className="space-y-3">
          <div>
            <label
              htmlFor={`reporter-date-${rdv.id}`}
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
            >
              Nouvelle date
            </label>
            <Input
              id={`reporter-date-${rdv.id}`}
              type="date"
              value={date}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(event) => handleDateChange(event.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor={`reporter-motif-${rdv.id}`}
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
            >
              Motif (optionnel)
            </label>
            <Input
              id={`reporter-motif-${rdv.id}`}
              value={motif}
              onChange={(event) => setMotif(event.target.value)}
              placeholder="Motif de consultation"
            />
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-medos-slate">
            Créneau
          </p>
          {loadingCreneaux ? (
            <div className="flex items-center gap-2 py-6 text-sm text-medos-slate">
              <Loader2 className="h-4 w-4 animate-spin text-medos-teal" />
              Chargement des créneaux…
            </div>
          ) : creneauxError ? (
            <p className="py-6 text-sm text-red-600">{creneauxError}</p>
          ) : creneaux.length === 0 ? (
            <p className="py-6 text-sm text-medos-slate">
              Aucun créneau disponible ce jour-là.
            </p>
          ) : (
            <CreneauPicker
              creneaux={creneaux}
              selection={selection}
              onSelect={setSelection}
            />
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          onClick={handleSave}
          disabled={saving || !selection}
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          {saving ? "Enregistrement…" : "Enregistrer le nouveau créneau"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onClose}
          disabled={saving}
        >
          Annuler
        </Button>
      </div>
    </div>
  );
}
