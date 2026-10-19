"use client";

import { useState } from "react";
import { BadgeCheck, Loader2, MailCheck, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { SlideOverPanel } from "@/components/admin/slide-over-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createPatientAccount } from "@/modules/admin/service/patient.api";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";

// Etat local du formulaire de creation d'un compte patient
type PatientForm = {
  nom: string;
  email: string;
  dateNaissance: string;
  sex: string;
  ville: string;
  adresse: string;
};

const EMPTY_FORM: PatientForm = {
  nom: "",
  email: "",
  dateNaissance: "",
  sex: "",
  ville: "",
  adresse: "",
};

// Espace admin cabinet > Patients : creation de comptes patients.
// Un mot de passe aleatoire est genere puis envoye par email au patient.
export function PatientsManager() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<PatientForm>(EMPTY_FORM);
  const [isCreating, setIsCreating] = useState(false);

  // Ferme le panneau et reinitialise le formulaire (bloque pendant la creation)
  function closePanel() {
    if (isCreating) return;
    setOpen(false);
    setForm(EMPTY_FORM);
  }

  // Cree le compte patient : validation front puis appel API
  async function handleCreate() {
    const nom = form.nom.trim();
    const email = form.email.trim();

    if (!nom) {
      toast.error("Le nom du patient est obligatoire.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Veuillez saisir une adresse email valide.");
      return;
    }

    setIsCreating(true);
    try {
      await createPatientAccount({
        nom,
        email,
        date_naissance: form.dateNaissance || null,
        sex: form.sex || null,
        groupe_sanguin: null,
        allergie: null,
        antecedents: null,
        adresse: form.adresse.trim() || null,
        ville: form.ville.trim() || null,
      });
      toast.success(
        `Compte patient créé pour ${nom}. Le mot de passe temporaire a été envoyé par email.`
      );
      setOpen(false);
      setForm(EMPTY_FORM);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Impossible de créer le compte patient.")
      );
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-medos-teal">
            Cabinet
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-medos-navy sm:text-3xl">
            Patients
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-medos-slate">
            Créez un compte d’accès pour un patient : un mot de passe temporaire
            est généré automatiquement puis envoyé par email.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <UserPlus className="h-4 w-4" />
          Créer un compte patient
        </Button>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-medos-line bg-white p-5 shadow-sm">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-medos-frost">
          <MailCheck className="h-5 w-5 text-medos-teal" />
        </span>
        <div className="text-sm text-medos-slate">
          <p className="font-semibold text-medos-navy">Comment ça marche ?</p>
          <p className="mt-1">
            Renseignez le nom et l’email du patient. Le compte est créé
            immédiatement et le patient reçoit ses identifiants de connexion par
            email. Il pourra ensuite se connecter à son espace pour gérer ses
            rendez-vous.
          </p>
        </div>
      </div>

      {/* Formulaire de creation (panneau lateral) */}
      <SlideOverPanel
        open={open}
        onClose={closePanel}
        title="Créer un compte patient"
        subtitle="Le mot de passe temporaire sera envoyé par email."
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="patient-nom"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Nom complet *
            </label>
            <Input
              id="patient-nom"
              value={form.nom}
              onChange={(event) =>
                setForm((current) => ({ ...current, nom: event.target.value }))
              }
              placeholder="Prénom et nom du patient"
              autoFocus
            />
          </div>

          <div>
            <label
              htmlFor="patient-email"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Email du compte *
            </label>
            <Input
              id="patient-email"
              type="email"
              value={form.email}
              onChange={(event) =>
                setForm((current) => ({ ...current, email: event.target.value }))
              }
              placeholder="email@exemple.com"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="patient-date"
                className="mb-1.5 block text-sm font-medium text-medos-navy"
              >
                Date de naissance
              </label>
              <Input
                id="patient-date"
                type="date"
                value={form.dateNaissance}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    dateNaissance: event.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label
                htmlFor="patient-sex"
                className="mb-1.5 block text-sm font-medium text-medos-navy"
              >
                Sexe
              </label>
              <select
                id="patient-sex"
                value={form.sex}
                onChange={(event) =>
                  setForm((current) => ({ ...current, sex: event.target.value }))
                }
                className="h-11 w-full rounded-lg border border-medos-line bg-white px-3 text-sm text-medos-ink transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40"
              >
                <option value="">Non précisé</option>
                <option value="HOME">Homme</option>
                <option value="FEM">Femme</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="patient-ville"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Ville
            </label>
            <Input
              id="patient-ville"
              value={form.ville}
              onChange={(event) =>
                setForm((current) => ({ ...current, ville: event.target.value }))
              }
              placeholder="Ville"
            />
          </div>

          <div>
            <label
              htmlFor="patient-adresse"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Adresse
            </label>
            <Input
              id="patient-adresse"
              value={form.adresse}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  adresse: event.target.value,
                }))
              }
              placeholder="Adresse"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <Button onClick={() => void handleCreate()} disabled={isCreating}>
              {isCreating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <BadgeCheck className="h-4 w-4" />
              )}
              {isCreating ? "Création…" : "Créer le compte"}
            </Button>
            <Button
              variant="secondary"
              onClick={closePanel}
              disabled={isCreating}
            >
              Annuler
            </Button>
          </div>
        </div>
      </SlideOverPanel>
    </div>
  );
}
