"use client";

import { useEffect, useState } from "react";
import {
  CalendarPlus,
  CheckCircle2,
  Loader2,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { CreneauPicker } from "@/components/rendezvous/creneau-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Medecin } from "@/modules/admin/schema/types";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import type { Creneau } from "@/modules/rendezvous/schema/types";
import {
  createRendezvousSecretaire,
  getCreneauxDuMedecin,
} from "@/modules/rendezvous/service/rendezvous.api";
import type { PatientSearch } from "@/modules/secretaire/schema/types";
import { rechercherPatients } from "@/modules/secretaire/service/patient.api";

// Panneau de création d'un rendez-vous par la secrétaire :
// recherche du patient, choix du médecin, date, créneau et motif
export function SecretaireCreatePanel({
  medecins,
  onClose,
  onCreated,
}: {
  medecins: Medecin[];
  onClose: () => void;
  onCreated: () => void;
}) {
  const [patientQuery, setPatientQuery] = useState("");
  const [patientResults, setPatientResults] = useState<PatientSearch[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [patient, setPatient] = useState<PatientSearch | null>(null);

  const [medecinId, setMedecinId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [creneaux, setCreneaux] = useState<Creneau[]>([]);
  const [loadingCreneaux, setLoadingCreneaux] = useState(false);
  const [creneauxError, setCreneauxError] = useState<string | null>(null);
  const [selection, setSelection] = useState<Creneau | null>(null);
  const [motif, setMotif] = useState("");
  const [saving, setSaving] = useState(false);

  // Recherche des patients par nom ou email (API secrétaire, 2 caractères min)
  async function handleSearch() {
    const terme = patientQuery.trim();
    if (terme.length < 2) {
      toast.error("Saisissez au moins 2 caractères pour rechercher un patient.");
      return;
    }
    setSearching(true);
    try {
      const resultats = await rechercherPatients(terme);
      setPatientResults(resultats);
      setSearched(true);
    } catch (cause) {
      toast.error(
        extractApiErrorMessage(cause, "Recherche patient impossible.")
      );
    } finally {
      setSearching(false);
    }
  }

  // Charge les créneaux du médecin sélectionné pour la date choisie
  useEffect(() => {
    if (!medecinId) {
      return;
    }
    let cancelled = false;
    getCreneauxDuMedecin(medecinId, date)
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
  }, [medecinId, date]);

  // Change la date cible et réinitialise la sélection / le chargement
  function handleDateChange(nouvelleDate: string) {
    setDate(nouvelleDate);
    setSelection(null);
    setCreneauxError(null);
    setLoadingCreneaux(true);
  }

  // Change le médecin cible et réinitialise les créneaux affichés
  function handleMedecinChange(nouveauMedecinId: string) {
    setMedecinId(nouveauMedecinId);
    setSelection(null);
    setCreneaux([]);
    setCreneauxError(null);
    setLoadingCreneaux(nouveauMedecinId !== "");
  }

  // Enregistre le rendez-vous (patient + médecin + créneau + motif)
  async function handleSubmit() {
    if (!patient) {
      toast.error("Sélectionnez un patient.");
      return;
    }
    if (!medecinId) {
      toast.error("Sélectionnez un médecin.");
      return;
    }
    if (!selection) {
      toast.error("Choisissez un créneau.");
      return;
    }
    setSaving(true);
    try {
      await createRendezvousSecretaire({
        id_patient: patient.id,
        id_medecin: medecinId,
        date_rendezvous: date,
        heur_debut: selection.heureDebut,
        heur_fin: selection.heureFin,
        motif: motif.trim() ? motif.trim() : undefined,
      });
      toast.success("Rendez-vous créé.");
      onCreated();
    } catch (cause) {
      toast.error(
        extractApiErrorMessage(cause, "Impossible de créer le rendez-vous.")
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full rounded-xl border border-medos-line bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-bold text-medos-navy">
          <CalendarPlus className="h-4 w-4 text-medos-teal" />
          Nouveau rendez-vous
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer le panneau de création"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-medos-slate transition-colors hover:bg-medos-frost hover:text-medos-navy"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 grid gap-4 lg:grid-cols-3">
        {/* Patient : recherche par nom ou email puis sélection */}
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-medos-slate">
            Patient
          </p>
          {patient ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-medos-teal/40 bg-medos-frost/40 px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-medos-navy">
                  {patient.name ?? "Patient"}
                </p>
                <p className="truncate text-xs text-medos-slate">
                  {patient.email ?? "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPatient(null);
                  setPatientResults([]);
                  setSearched(false);
                  setPatientQuery("");
                }}
                className="shrink-0 text-xs font-semibold text-medos-teal hover:underline"
              >
                Changer
              </button>
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                <Input
                  value={patientQuery}
                  onChange={(event) => setPatientQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void handleSearch();
                    }
                  }}
                  placeholder="Nom ou email du patient"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleSearch}
                  disabled={searching}
                  aria-label="Rechercher un patient"
                >
                  {searching ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </Button>
              </div>
              {searched &&
                (patientResults.length === 0 ? (
                  <p className="mt-2 text-xs text-medos-slate">
                    Aucun patient trouvé.
                  </p>
                ) : (
                  <ul className="mt-2 max-h-40 divide-y divide-medos-line overflow-y-auto rounded-lg border border-medos-line bg-white">
                    {patientResults.map((resultat) => (
                      <li key={resultat.id}>
                        <button
                          type="button"
                          onClick={() => setPatient(resultat)}
                          className="flex w-full items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-medos-frost"
                        >
                          <UserRound className="h-4 w-4 shrink-0 text-medos-teal" />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-medos-navy">
                              {resultat.name ?? "Patient"}
                            </span>
                            <span className="block truncate text-xs text-medos-slate">
                              {resultat.email ?? "—"}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ))}
            </>
          )}
        </div>

        {/* Médecin, date et motif du rendez-vous */}
        <div className="space-y-3">
          <div>
            <label
              htmlFor="creation-medecin"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
            >
              Médecin
            </label>
            <select
              id="creation-medecin"
              value={medecinId}
              onChange={(event) => handleMedecinChange(event.target.value)}
              className="h-11 w-full rounded-lg border border-medos-line bg-white px-3 text-sm text-medos-ink transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40"
            >
              <option value="">Sélectionner un médecin</option>
              {medecins.map((medecin) => (
                <option key={medecin.id} value={medecin.id}>
                  Dr {medecin.prenom} {medecin.nom}
                  {medecin.specialite ? ` — ${medecin.specialite}` : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="creation-date"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
            >
              Date
            </label>
            <Input
              id="creation-date"
              type="date"
              value={date}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(event) => handleDateChange(event.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="creation-motif"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-medos-slate"
            >
              Motif (optionnel)
            </label>
            <Input
              id="creation-motif"
              value={motif}
              onChange={(event) => setMotif(event.target.value)}
              placeholder="Motif de consultation"
            />
          </div>
        </div>

        {/* Créneaux du médecin pour la date choisie */}
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-medos-slate">
            Créneau
          </p>
          {!medecinId ? (
            <p className="py-6 text-sm text-medos-slate">
              Sélectionnez un médecin pour afficher ses créneaux.
            </p>
          ) : loadingCreneaux ? (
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
        <Button type="button" onClick={handleSubmit} disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          {saving ? "Enregistrement…" : "Créer le rendez-vous"}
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
