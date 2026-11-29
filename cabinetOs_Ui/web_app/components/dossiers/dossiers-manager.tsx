"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Building2,
  CalendarDays,
  ClipboardPlus,
  Eye,
  FileText,
  FolderOpen,
  Loader2,
  Pencil,
  RotateCw,
  Search,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DataPagination } from "@/components/ui/data-pagination";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { SlideOverPanel } from "@/components/admin/slide-over-panel";
import { DocumentList } from "@/components/dossiers/document-list";
import { useSelectedCabinet } from "@/components/admin/use-selected-cabinet";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import {
  createDossierMedical,
  getDossiersDuCabinetPage,
  getDossiersDuMedecinPage,
  updateDossierMedical,
  uploadDossierFolder,
} from "@/modules/dossierMedical/service/dossierMedical.api";
import type { PageResponse } from "@/modules/admin/schema/types";
import type { DossierMedical } from "@/modules/dossierMedical/schema/types";
import { getMesRdvMedecin, getRdvCabinetAdmin } from "@/modules/rendezvous/service/rendezvous.api";
import type { Rendezvous } from "@/modules/rendezvous/schema/types";

type LoadPhase = "loading" | "ready" | "refreshing";
type Mode = "admin" | "medecin";

type FormState = {
  diagnostic: string;
  observation: string;
  traitement: string;
  dateConsultation: string;
};

const emptyForm: FormState = {
  diagnostic: "",
  observation: "",
  traitement: "",
  dateConsultation: "",
};

const toInputValue = (iso: string | null) => (iso ? iso.slice(0, 16) : "");

const formatDate = (iso: string | null): string => {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (iso: string | null): string => {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function patientInitials(dossier: DossierMedical): string {
  const name = dossier.nomPatient?.trim();
  if (!name) return "??";
  const parts = name.split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "??";
}

function medecinName(dossier: DossierMedical): string {
  if (!dossier.prenomMedecin && !dossier.nomMedecin) return "—";
  return `Dr ${dossier.prenomMedecin ?? ""} ${dossier.nomMedecin ?? ""}`.trim();
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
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

function MedicalBlock({
  title,
  content,
}: {
  title: string;
  content: string | null;
}) {
  return (
    <div>
      <h3 className="mb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-medos-teal">
        {title}
      </h3>
      <p className="rounded-lg border border-medos-line bg-medos-mist/50 px-4 py-3 text-sm leading-relaxed text-medos-ink">
        {content?.trim() || "Aucune information renseignée."}
      </p>
    </div>
  );
}

export function DossiersManager({ mode }: { mode: Mode }) {
  const cabinet = useSelectedCabinet();
  const cabinetId = mode === "admin" ? (cabinet?.id ?? null) : null;

  const [dossiers, setDossiers] = useState<DossierMedical[]>([]);
  const [pageInfo, setPageInfo] = useState<PageResponse<DossierMedical>>({
    content: [],
    page: 0,
    size: 20,
    total: 0,
    totalPages: 0,
  });
  const [phase, setPhase] = useState<LoadPhase>("loading");
  const [hasError, setHasError] = useState(false);
  const [query, setQuery] = useState("");

  const [detailsTarget, setDetailsTarget] = useState<DossierMedical | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const [editTarget, setEditTarget] = useState<DossierMedical | null>(null);
  const [editForm, setEditForm] = useState<FormState>(emptyForm);
  const [isUpdating, setIsUpdating] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [rdvs, setRdvs] = useState<Rendezvous[]>([]);
  const [rdvId, setRdvId] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [createForm, setCreateForm] = useState<FormState>(emptyForm);
  const [isCreating, setIsCreating] = useState(false);

  const isLoading = phase === "loading";

  const loadPage = useCallback(
    async (page: number, size: number) => {
      return mode === "admin" && cabinetId
        ? getDossiersDuCabinetPage(cabinetId, page, size)
        : getDossiersDuMedecinPage(page, size);
    },
    [mode, cabinetId]
  );

  const reload = async () => {
    setPhase("refreshing");
    try {
      const data = await loadPage(pageInfo.page, pageInfo.size);
      setDossiers(data.content);
      setPageInfo(data);
      setHasError(false);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible de charger les dossiers médicaux."
        )
      );
      setHasError(true);
    } finally {
      setPhase("ready");
    }
  };

  const handlePageChange = async (targetPage: number) => {
    setPhase("refreshing");
    try {
      const data = await loadPage(targetPage, pageInfo.size);
      setDossiers(data.content);
      setPageInfo(data);
      setHasError(false);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible de charger les dossiers médicaux."
        )
      );
      setHasError(true);
    } finally {
      setPhase("ready");
    }
  };

  const handlePageSizeChange = async (size: number) => {
    setPhase("refreshing");
    try {
      const data = await loadPage(0, size);
      setDossiers(data.content);
      setPageInfo(data);
      setHasError(false);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible de charger les dossiers médicaux."
        )
      );
      setHasError(true);
    } finally {
      setPhase("ready");
    }
  };

  const handleFolderUpload = async (files: FileList | null) => {
    if (!detailsTarget || !files || files.length === 0) return;
    const selected = Array.from(files);
    const maxFiles = 30;
    const maxSize = 20 * 1024 * 1024;

    if (selected.length > maxFiles) {
      toast.error(`Vous pouvez importer ${maxFiles} fichiers au maximum.`);
      return;
    }
    const oversized = selected.find((file) => file.size > maxSize);
    if (oversized) {
      toast.error(`Le fichier « ${oversized.name} » dépasse la limite de 20 Mo.`);
      return;
    }

    setIsUploading(true);
    try {
      const updated = await uploadDossierFolder(detailsTarget.id, selected);
      setDetailsTarget(updated);
      setDossiers((current) =>
        current.map((dossier) => (dossier.id === updated.id ? updated : dossier))
      );
      toast.success(
        selected.length > 1
          ? `${selected.length} documents ont été ajoutés au dossier.`
          : "Document ajouté au dossier."
      );
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Impossible d’importer ces documents.")
      );
    } finally {
      setIsUploading(false);
      if (folderInputRef.current) folderInputRef.current.value = "";
    }
  };

  useEffect(() => {
    let cancelled = false;
    if (mode === "admin" && !cabinetId) {
      return () => {
        cancelled = true;
      };
    }
    const load = async () => {
      try {
        const data = await loadPage(0, 20);
        if (cancelled) return;
        setDossiers(data.content);
        setPageInfo(data);
        setHasError(false);
      } catch {
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setPhase("ready");
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [mode, cabinetId, loadPage]);

  useEffect(() => {
    if (!addOpen) return;
    if (mode !== "admin" && mode !== "medecin") return;
    let cancelled = false;
    const load = async () => {
      try {
        const data =
          mode === "admin" && cabinetId
            ? await getRdvCabinetAdmin(cabinetId)
            : await getMesRdvMedecin();
        if (!cancelled) setRdvs(data);
      } catch {
        if (!cancelled) {
          toast.error("Impossible de charger les rendez-vous.");
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [mode, addOpen, cabinetId]);

  const openEdit = (dossier: DossierMedical) => {
    setEditTarget(dossier);
    setEditForm({
      diagnostic: dossier.diagnostic ?? "",
      observation: dossier.observation ?? "",
      traitement: dossier.traitement ?? "",
      dateConsultation: toInputValue(dossier.dateConsultation),
    });
  };

  const closeEdit = () => {
    setEditTarget(null);
    setEditForm(emptyForm);
  };

  const closeCreate = () => {
    setAddOpen(false);
    setRdvId("");
    setPatientEmail("");
    setCreateForm(emptyForm);
  };

  const handleUpdateSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editTarget) return;

    setIsUpdating(true);
    try {
      await updateDossierMedical(editTarget.id, {
        diagnostic: editForm.diagnostic.trim() || undefined,
        observation: editForm.observation.trim() || undefined,
        traitement: editForm.traitement.trim() || undefined,
        date_consultation: editForm.dateConsultation || undefined,
      });
      toast.success("Dossier médical mis à jour avec succès.");
      closeEdit();
      await reload();
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Une erreur est survenue lors de la modification du dossier."
        )
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCreateSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    if (!rdvId) {
      toast.error("Veuillez sélectionner le rendez-vous associé.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientEmail.trim())) {
      toast.error("Veuillez saisir l'email valide du patient.");
      return;
    }
    if (!createForm.dateConsultation) {
      toast.error("Veuillez renseigner la date de consultation.");
      return;
    }

    setIsCreating(true);
    try {
      const message = await createDossierMedical({
        email_patient: patientEmail.trim(),
        diagnostique: createForm.diagnostic.trim(),
        observation: createForm.observation.trim(),
        traitement: createForm.traitement.trim(),
        id_rendezvous: rdvId,
        date_consultation: createForm.dateConsultation,
      });
      toast.success(message || "Dossier médical créé avec succès.");
      closeCreate();
      await reload();
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible de créer le dossier médical."
        )
      );
    } finally {
      setIsCreating(false);
    }
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? dossiers.filter((dossier) =>
        dossier.nomPatient?.toLowerCase().includes(normalizedQuery)
      )
    : dossiers;

  if (mode === "admin" && !cabinet?.id) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
          <Building2 className="h-5 w-5 text-medos-teal" />
        </span>
        <h3 className="mt-4 text-lg font-bold text-medos-navy">
          Aucun cabinet sélectionné
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-medos-slate">
          Sélectionnez un cabinet depuis la barre en haut pour consulter ses
          dossiers médicaux.
        </p>
        <Button href="/admin-cabinet/parametres" className="mt-5">
          Configurer mes cabinets
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-medos-slate">
          {mode === "admin"
            ? `Cabinet : <span className="font-semibold text-medos-navy">${cabinet?.nom}</span> ·`
            : "Vos dossiers patients ·"}{" "}
          {pageInfo.total === 0
            ? "aucun dossier"
            : `${pageInfo.total} ${
                pageInfo.total > 1 ? "dossiers" : "dossier"
              }`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-medos-slate/70" />
            <Input
              type="search"
              placeholder="Rechercher un patient…"
              className="w-56 pl-9"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Rechercher un patient"
            />
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void reload()}
            disabled={phase === "refreshing"}
          >
            <RotateCw
              className={
                phase === "refreshing" ? "h-4 w-4 animate-spin" : "h-4 w-4"
              }
            />
            Actualiser
          </Button>
          {mode === "medecin" || (mode === "admin" && !!cabinetId) ? (
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <ClipboardPlus className="h-4 w-4" />
              Nouveau dossier
            </Button>
          ) : null}
        </div>
      </div>

      {hasError && dossiers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-medos-line bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-medos-navy">
            Impossible de charger les dossiers médicaux.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => void reload()}
            disabled={phase === "refreshing"}
          >
            Réessayer
          </Button>
        </div>
      ) : isLoading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-medos-line bg-white" />
      ) : dossiers.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
            <FolderOpen className="h-5 w-5 text-medos-teal" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-medos-navy">
            Aucun dossier médical
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-medos-slate">
            {mode === "admin"
              ? "Les dossiers apparaîtront ici dès qu'un médecin en aura créé un."
              : "Créez le premier dossier médical depuis un rendez-vous terminé."}
          </p>
          {mode === "medecin" || (mode === "admin" && !!cabinetId) ? (
            <Button onClick={() => setAddOpen(true)} className="mt-5">
              <ClipboardPlus className="h-4 w-4" />
              Nouveau dossier
            </Button>
          ) : null}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-14 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-medos-frost">
            <Search className="h-5 w-5 text-medos-teal" />
          </span>
          <h3 className="mt-4 text-base font-bold text-medos-navy">
            Aucun résultat pour « {query} »
          </h3>
          <p className="mt-1 text-sm text-medos-slate">
            Essayez un autre nom de patient.
          </p>
        </div>
      ) : (
        <section className="rounded-2xl border border-medos-line bg-white shadow-sm">
          <header className="flex items-center justify-between gap-3 border-b border-medos-line px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-medos-navy">
                Liste des dossiers médicaux
              </h2>
              <p className="text-xs text-medos-slate">
                {normalizedQuery ? filtered.length : pageInfo.total} résultat
                {(normalizedQuery ? filtered.length : pageInfo.total) > 1
                  ? "s"
                  : ""}
              </p>
            </div>
          </header>
          <div className="overflow-x-auto">
            <table className="medos-data-table w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="bg-medos-mist/40 text-xs uppercase tracking-wide text-medos-slate">
                  <th className="px-5 py-3 font-semibold">Patient</th>
                  <th className="px-5 py-3 font-semibold">Médecin</th>
                  <th className="px-5 py-3 font-semibold">Consultation</th>
                  <th className="px-5 py-3 font-semibold">Diagnostic</th>
                  <th className="px-5 py-3 font-semibold">Rendez-vous</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((dossier) => (
                  <tr
                    key={dossier.id}
                    className="transition-colors odd:bg-medos-mist/40 hover:bg-medos-frost/60"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={dossier.photoPatientUrl}
                          alt={dossier.nomPatient ?? "Patient"}
                          fallback={patientInitials(dossier)}
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-medos-navy">
                            {dossier.nomPatient ?? "Patient inconnu"}
                          </span>
                          <span
                            className="block truncate font-mono text-[10px] text-medos-slate"
                            title={dossier.patientId ?? ""}
                          >
                            {dossier.patientId
                              ? dossier.patientId.slice(0, 8)
                              : ""}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-medos-ink">
                      {medecinName(dossier)}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 text-medos-slate">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(dossier.dateConsultation)}
                      </span>
                    </td>
                    <td className="max-w-[220px] px-5 py-4">
                      <p className="truncate text-medos-slate">
                        {dossier.diagnostic?.trim() || "—"}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className="font-mono text-[10px] text-medos-slate"
                        title={dossier.rendezvousId ?? ""}
                      >
                        {dossier.rendezvousId
                          ? dossier.rendezvousId.slice(0, 8)
                          : "—"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          aria-label={`Voir le dossier de ${dossier.nomPatient ?? ""}`}
                          onClick={() => setDetailsTarget(dossier)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-medos-slate transition-colors hover:bg-medos-frost hover:text-medos-navy"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Modifier le dossier de ${dossier.nomPatient ?? ""}`}
                          onClick={() => openEdit(dossier)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-medos-slate transition-colors hover:bg-medos-frost hover:text-medos-navy"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <DataPagination
            page={pageInfo}
            onPageChange={(target) => void handlePageChange(target)}
            onPageSizeChange={(size) => void handlePageSizeChange(size)}
            disabled={phase === "refreshing"}
            libelle="dossiers"
          />
        </section>
      )}

      <SlideOverPanel
        open={detailsTarget !== null}
        onClose={() => setDetailsTarget(null)}
        title="Dossier médical"
        subtitle={
          detailsTarget?.nomPatient
            ? `Patient : ${detailsTarget.nomPatient}`
            : undefined
        }
      >
        {detailsTarget ? (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-medos-line bg-medos-mist/60 px-4 py-3.5">
              <Avatar
                src={detailsTarget.photoPatientUrl}
                alt={detailsTarget.nomPatient ?? "Patient"}
                fallback={patientInitials(detailsTarget)}
                className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-medos-frost text-sm font-bold text-medos-teal-dark"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-medos-navy">
                  {detailsTarget.nomPatient ?? "Patient inconnu"}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-medos-slate">
                  <Avatar
                    src={detailsTarget.photoMedecinUrl}
                    alt={medecinName(detailsTarget)}
                    className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-medos-teal text-[8px] font-bold text-white"
                  />
                  {medecinName(detailsTarget)}
                </p>
              </div>
            </div>

            <div>
              <h3 className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-medos-teal">
                Consultation
              </h3>
              <DetailRow
                label="Date"
                value={formatDateTime(detailsTarget.dateConsultation)}
              />
              <DetailRow
                label="Rendez-vous"
                value={
                  detailsTarget.rendezvousId
                    ? detailsTarget.rendezvousId.slice(0, 8)
                    : "—"
                }
              />
              <DetailRow label="Médecin" value={medecinName(detailsTarget)} />
            </div>

            <MedicalBlock title="Diagnostic" content={detailsTarget.diagnostic} />
            <MedicalBlock title="Observations" content={detailsTarget.observation} />
            <MedicalBlock title="Traitement" content={detailsTarget.traitement} />

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-medos-teal">
                    <FolderOpen className="h-4 w-4" aria-hidden />
                    Documents médicaux
                  </h3>
                  <p className="mt-1 text-xs text-medos-slate">
                    PDF, images ou documents bureautiques · 20 Mo maximum par fichier.
                  </p>
                </div>
                <input
                  ref={folderInputRef}
                  type="file"
                  multiple
                  className="sr-only"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.png,.jpg,.jpeg,.webp,.zip"
                  onChange={(event) => void handleFolderUpload(event.target.files)}
                />
                <Button
                  size="sm"
                  disabled={isUploading}
                  onClick={() => folderInputRef.current?.click()}
                >
                  {isUploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UploadCloud className="h-4 w-4" />
                  )}
                  Importer des documents
                </Button>
              </div>
              <DocumentList documents={detailsTarget.documents} />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Button
                variant="secondary"
                onClick={() => {
                  setDetailsTarget(null);
                  openEdit(detailsTarget);
                }}
              >
                <Pencil className="h-4 w-4" />
                Modifier
              </Button>
              <Button variant="secondary" onClick={() => setDetailsTarget(null)}>
                Fermer
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center text-sm text-medos-slate">
            Chargement…
          </div>
        )}
      </SlideOverPanel>

      <SlideOverPanel
        open={editTarget !== null}
        onClose={isUpdating ? () => {} : closeEdit}
        title="Modifier le dossier médical"
        subtitle={
          editTarget?.nomPatient
            ? `Patient : ${editTarget.nomPatient}`
            : undefined
        }
      >
        <form onSubmit={handleUpdateSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="dossier-diagnostic"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Diagnostic
            </label>
            <textarea
              id="dossier-diagnostic"
              rows={3}
              maxLength={2000}
              value={editForm.diagnostic}
              onChange={(event) =>
                setEditForm({ ...editForm, diagnostic: event.target.value })
              }
              className="w-full rounded-lg border border-medos-line bg-white px-4 py-2.5 text-sm text-medos-ink placeholder:text-medos-slate/60 transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40"
            />
          </div>
          <div>
            <label
              htmlFor="dossier-observation"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Observations
            </label>
            <textarea
              id="dossier-observation"
              rows={4}
              maxLength={4000}
              value={editForm.observation}
              onChange={(event) =>
                setEditForm({ ...editForm, observation: event.target.value })
              }
              className="w-full rounded-lg border border-medos-line bg-white px-4 py-2.5 text-sm text-medos-ink placeholder:text-medos-slate/60 transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40"
            />
          </div>
          <div>
            <label
              htmlFor="dossier-traitement"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Traitement
            </label>
            <textarea
              id="dossier-traitement"
              rows={3}
              maxLength={2000}
              value={editForm.traitement}
              onChange={(event) =>
                setEditForm({ ...editForm, traitement: event.target.value })
              }
              className="w-full rounded-lg border border-medos-line bg-white px-4 py-2.5 text-sm text-medos-ink placeholder:text-medos-slate/60 transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40"
            />
          </div>
          <div>
            <label
              htmlFor="dossier-date"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Date de consultation
            </label>
            <Input
              id="dossier-date"
              type="datetime-local"
              value={editForm.dateConsultation}
              onChange={(event) =>
                setEditForm({
                  ...editForm,
                  dateConsultation: event.target.value,
                })
              }
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <Button type="submit" disabled={isUpdating}>
              {isUpdating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              {isUpdating ? "Modification…" : "Enregistrer"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={closeEdit}
              disabled={isUpdating}
            >
              Annuler
            </Button>
          </div>
        </form>
      </SlideOverPanel>

      <SlideOverPanel
        open={addOpen}
        onClose={isCreating ? () => {} : closeCreate}
        title="Nouveau dossier médical"
        subtitle="À rattacher à un rendez-vous terminé"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="dossier-add-rdv"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Rendez-vous *
            </label>
            <select
              id="dossier-add-rdv"
              aria-label="Rendez-vous associé"
              value={rdvId}
              onChange={(event) => setRdvId(event.target.value)}
              className="w-full rounded-lg border border-medos-line bg-white px-3 py-2.5 text-sm text-medos-ink transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40"
            >
              <option value="">Sélectionnez un rendez-vous…</option>
              {rdvs.map((rdv) => (
                <option key={rdv.id} value={rdv.id}>
                {rdv.dateRendezvous} {rdv.heureDebut}
                {mode === "admin" && rdv.nomMedecin
                  ? ` — ${rdv.nomMedecin}`
                  : ""}
                {rdv.nomPatient ? ` — ${rdv.nomPatient}` : ""}
              </option>
              ))}
            </select>
            {rdvs.length === 0 && (
              <p className="mt-1.5 text-xs text-medos-slate">
                Aucun rendez-vous trouvé{mode === "admin" ? " pour ce cabinet" : " pour votre agenda"}.
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="dossier-add-email"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Email du patient *
            </label>
            <Input
              id="dossier-add-email"
              type="email"
              placeholder="patient@exemple.com"
              value={patientEmail}
              onChange={(event) => setPatientEmail(event.target.value)}
              required
            />
          </div>
          <div>
            <label
              htmlFor="dossier-add-diagnostic"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Diagnostic
            </label>
            <textarea
              id="dossier-add-diagnostic"
              rows={3}
              maxLength={2000}
              value={createForm.diagnostic}
              onChange={(event) =>
                setCreateForm({ ...createForm, diagnostic: event.target.value })
              }
              className="w-full rounded-lg border border-medos-line bg-white px-4 py-2.5 text-sm text-medos-ink placeholder:text-medos-slate/60 transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40"
            />
          </div>
          <div>
            <label
              htmlFor="dossier-add-observation"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Observations
            </label>
            <textarea
              id="dossier-add-observation"
              rows={4}
              maxLength={4000}
              value={createForm.observation}
              onChange={(event) =>
                setCreateForm({ ...createForm, observation: event.target.value })
              }
              className="w-full rounded-lg border border-medos-line bg-white px-4 py-2.5 text-sm text-medos-ink placeholder:text-medos-slate/60 transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40"
            />
          </div>
          <div>
            <label
              htmlFor="dossier-add-traitement"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Traitement
            </label>
            <textarea
              id="dossier-add-traitement"
              rows={3}
              maxLength={2000}
              value={createForm.traitement}
              onChange={(event) =>
                setCreateForm({ ...createForm, traitement: event.target.value })
              }
              className="w-full rounded-lg border border-medos-line bg-white px-4 py-2.5 text-sm text-medos-ink placeholder:text-medos-slate/60 transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40"
            />
          </div>
          <div>
            <label
              htmlFor="dossier-add-date"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Date de consultation *
            </label>
            <Input
              id="dossier-add-date"
              type="datetime-local"
              value={createForm.dateConsultation}
              onChange={(event) =>
                setCreateForm({
                  ...createForm,
                  dateConsultation: event.target.value,
                })
              }
              required
            />
          </div>

          <p className="rounded-lg border border-medos-line bg-medos-frost px-4 py-3 text-xs leading-relaxed text-medos-slate">
            Un email invitera le patient à accepter le rattachement du dossier depuis son espace personnel.
          </p>

          <div className="flex items-center gap-3 pt-1">
            <Button type="submit" disabled={isCreating}>
              {isCreating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
              {isCreating ? "Création…" : "Créer le dossier"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={closeCreate}
              disabled={isCreating}
            >
              Annuler
            </Button>
          </div>
        </form>
      </SlideOverPanel>
    </div>
  );
}