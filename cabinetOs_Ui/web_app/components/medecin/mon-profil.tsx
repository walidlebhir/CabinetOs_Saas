"use client";

import { useEffect, useRef, useState } from "react";
import {
  Award,
  BriefcaseBusiness,
  Building2,
  CalendarRange,
  Camera,
  Loader2,
  Mail,
  Pencil,
  Phone,
  RotateCw,
  Save,
  ShieldCheck,
  Stethoscope,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { resolvePhotoUrl } from "@/lib/utils";
import {
  deleteMyPhoto,
  getMyProfile,
  updateMyProfile,
  uploadMyPhoto,
} from "@/modules/admin/service/medecin.api";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import type { Medecin } from "@/modules/admin/schema/types";

type Phase = "loading" | "ready" | "refreshing";

function initials(medecin: Medecin): string {
  const first = medecin.prenom?.trim()?.[0] ?? "";
  const last = medecin.nom?.trim()?.[0] ?? "";
  return `${first}${last}`.toUpperCase() || "DR";
}

export function MonProfilMedecin() {
  const [medecin, setMedecin] = useState<Medecin | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [hasError, setHasError] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    specialite: "",
    teliphone: "",
    biographie: "",
    anneesExperience: 0,
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      getMyProfile()
        .then((data) => {
          if (!cancelled) {
            setMedecin(data);
            setHasError(false);
          }
        })
        .catch((error) => {
          if (!cancelled) {
            setHasError(true);
            toast.error(
              extractApiErrorMessage(
                error,
                "Impossible de charger votre profil."
              )
            );
          }
        })
        .finally(() => {
          if (!cancelled) setPhase("ready");
        });
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefresh = () => {
    setPhase("refreshing");
    const reload = async () => {
      try {
        const data = await getMyProfile();
        setMedecin(data);
        setHasError(false);
      } catch (error) {
        toast.error(
          extractApiErrorMessage(error, "Impossible de charger votre profil.")
        );
      } finally {
        setPhase("ready");
      }
    };
    void reload();
  };

  const handlePhotoSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Le fichier doit être une image (JPG, PNG ou WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("L'image ne doit pas dépasser 5 Mo.");
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const updated = await uploadMyPhoto(file);
      setMedecin(updated);
      toast.success("Photo de profil mise à jour.");
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible de téléverser la photo de profil."
        )
      );
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handlePhotoDelete = async () => {
    setIsUploadingPhoto(true);
    try {
      const updated = await deleteMyPhoto();
      setMedecin(updated);
      toast.success("Photo de profil supprimée.");
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible de supprimer la photo de profil."
        )
      );
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const startEditing = () => {
    if (!medecin) return;
    setForm({
      specialite: medecin.specialite ?? "",
      teliphone: medecin.teliphone ?? "",
      biographie: medecin.biographie ?? "",
      anneesExperience: medecin.anneesExperience ?? 0,
    });
    setIsEditing(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.specialite.trim()) {
      toast.error("La spécialité est obligatoire.");
      return;
    }
    const years = Number(form.anneesExperience);
    if (!Number.isFinite(years) || years < 0 || years > 80) {
      toast.error(
        "Les années d'expérience doivent être comprises entre 0 et 80."
      );
      return;
    }
    setIsSaving(true);
    try {
      const updated = await updateMyProfile({
        specialite: form.specialite.trim(),
        teliphone: form.teliphone.trim(),
        biographie: form.biographie.trim(),
        anneesExperience: years,
      });
      setMedecin(updated);
      setIsEditing(false);
      toast.success("Informations mises à jour.");
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible de mettre à jour vos informations."
        )
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (phase === "loading") {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-medos-line/60" />
        <div className="h-64 animate-pulse rounded-2xl border border-medos-line bg-white" />
      </div>
    );
  }

  if (!medecin || hasError) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-medos-navy">
            Mon profil
          </h1>
          <p className="mt-1 text-sm text-medos-slate">
            Vos informations professionnelles en tant que médecin.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
            <UserRound className="h-5 w-5 text-medos-teal" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-medos-navy">
            Impossible de charger votre profil
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-medos-slate">
            Votre compte n&apos;est peut-être relié à aucun profil médecin, ou
            le backend est indisponible. Réessayez.
          </p>
          <Button
            variant="secondary"
            onClick={handleRefresh}
            disabled={phase === "refreshing"}
            className="mt-5"
          >
            <RotateCw
              className={
                phase === "refreshing" ? "h-4 w-4 animate-spin" : "h-4 w-4"
              }
            />
            Réessayer
          </Button>
        </div>
      </div>
    );
  }

  const infoItems: { icon: typeof Mail; label: string; value: string }[] = [
    {
      icon: Stethoscope,
      label: "Spécialité",
      value: medecin.specialite || "Non renseignée",
    },
    {
      icon: Award,
      label: "Numéro d'ordre",
      value: medecin.numeroOrder || "Non renseigné",
    },
    {
      icon: Phone,
      label: "Téléphone",
      value: medecin.teliphone || "Non renseigné",
    },
    {
      icon: Mail,
      label: "Email",
      value: medecin.email ?? "Non renseigné",
    },
    {
      icon: BriefcaseBusiness,
      label: "Années d'expérience",
      value: `${medecin.anneesExperience} an${medecin.anneesExperience > 1 ? "s" : ""}`,
    },
    {
      icon: Building2,
      label: "Cabinet",
      value: medecin.cabinetNom ?? "Non rattaché",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-medos-navy">
          Mon profil
        </h1>
        <p className="mt-1 text-sm text-medos-slate">
          Vos informations professionnelles en tant que médecin.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-medos-line bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-4 bg-gradient-to-r from-medos-frost to-white p-6">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploadingPhoto}
            className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-medos-teal text-lg font-bold text-white shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
            aria-label="Changer la photo de profil"
          >
            {medecin.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resolvePhotoUrl(medecin.photoUrl)}
                alt={`Photo de Dr ${medecin.prenom} ${medecin.nom}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center">
                {initials(medecin)}
              </span>
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
              {isUploadingPhoto ? (
                <Loader2 className="h-5 w-5 animate-spin text-white" />
              ) : (
                <Camera className="h-5 w-5 text-white" />
              )}
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handlePhotoSelect}
          />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-bold text-medos-navy">
              Dr {medecin.prenom} {medecin.nom}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-medos-slate">
              <Stethoscope className="h-4 w-4 text-medos-teal" />
              {medecin.specialite || "Spécialité non renseignée"}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingPhoto}
              >
                <Camera className="h-4 w-4" />
                {medecin.photoUrl ? "Changer la photo" : "Ajouter une photo"}
              </Button>
              {medecin.photoUrl && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handlePhotoDelete}
                  disabled={isUploadingPhoto}
                >
                  <Trash2 className="h-4 w-4" />
                  Supprimer
                </Button>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              onClick={isEditing ? () => setIsEditing(false) : startEditing}
            >
              <Pencil className="h-4 w-4" />
              {isEditing ? "Annuler" : "Modifier"}
            </Button>
            <Button
              variant="secondary"
              onClick={handleRefresh}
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
        </div>

        <dl className="grid gap-px border-t border-medos-line bg-medos-line sm:grid-cols-2 lg:grid-cols-3">
          {infoItems.map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-white p-5">
              <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-medos-slate">
                <Icon className="h-4 w-4 text-medos-teal" />
                {label}
              </dt>
              <dd className="mt-1.5 break-words text-sm font-medium text-medos-ink">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {isEditing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-medos-line bg-white p-5 shadow-sm sm:p-6"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-medos-navy">
            <Pencil className="h-4 w-4 text-medos-teal" />
            Modifier mes informations
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="specialite"
                className="mb-1.5 block text-sm font-medium text-medos-navy"
              >
                Spécialité
              </label>
              <Input
                id="specialite"
                value={form.specialite}
                onChange={(event) =>
                  setForm((f) => ({ ...f, specialite: event.target.value }))
                }
                placeholder="Cardiologie"
                required
              />
            </div>
            <div>
              <label
                htmlFor="teliphone"
                className="mb-1.5 block text-sm font-medium text-medos-navy"
              >
                Téléphone
              </label>
              <Input
                id="teliphone"
                value={form.teliphone}
                onChange={(event) =>
                  setForm((f) => ({ ...f, teliphone: event.target.value }))
                }
                placeholder="06 12 34 56 78"
              />
            </div>
            <div>
              <label
                htmlFor="anneesExperience"
                className="mb-1.5 block text-sm font-medium text-medos-navy"
              >
                Années d&apos;expérience
              </label>
              <Input
                id="anneesExperience"
                type="number"
                min={0}
                max={80}
                value={form.anneesExperience}
                onChange={(event) =>
                  setForm((f) => ({
                    ...f,
                    anneesExperience: Number(event.target.value),
                  }))
                }
                className="sm:max-w-[160px]"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="biographie"
                className="mb-1.5 block text-sm font-medium text-medos-navy"
              >
                Biographie
              </label>
              <textarea
                id="biographie"
                rows={4}
                value={form.biographie}
                onChange={(event) =>
                  setForm((f) => ({ ...f, biographie: event.target.value }))
                }
                placeholder="Quelques mots sur votre parcours, vos expertises…"
                className="w-full rounded-lg border border-medos-line bg-white px-3 py-2.5 text-sm text-medos-ink placeholder:text-medos-slate/60 transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40"
              />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isSaving ? "Enregistrement…" : "Enregistrer"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsEditing(false)}
              disabled={isSaving}
            >
              Annuler
            </Button>
          </div>
        </form>
      )}

      <div className="rounded-2xl border border-medos-line bg-white p-5 shadow-sm sm:p-6">
        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-medos-navy">
          <CalendarRange className="h-4 w-4 text-medos-teal" />
          Biographie
        </h3>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-medos-ink">
          {medecin.biographie?.trim()
            ? medecin.biographie
            : "Aucune biographie renseignée pour le moment."}
        </p>
      </div>

      <div className="rounded-2xl border border-medos-line bg-white p-5 shadow-sm sm:p-6">
        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-medos-navy">
          <ShieldCheck className="h-4 w-4 text-medos-teal" />
          Compte
        </h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-medos-slate">
              Identifiant
            </p>
            <p className="mt-1 break-words text-sm font-medium text-medos-ink">
              {medecin.email ?? "—"}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-medos-slate">
              Statut
            </p>
            <span
              className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                medecin.accountActive === false
                  ? "bg-red-50 text-red-700"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {medecin.hasAccount
                ? medecin.accountActive === false
                  ? "Compte désactivé"
                  : "Compte actif"
                : "Aucun compte lié"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
