"use client";

import { useEffect, useState } from "react";
import { FileText, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { DataPagination } from "@/components/ui/data-pagination";
import { DocumentList } from "@/components/dossiers/document-list";
import { normaliserPage } from "@/modules/admin/service/pagination";
import type { PageResponse } from "@/modules/admin/schema/types";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import type { DossierMedical } from "@/modules/dossierMedical/schema/types";

type Demande = {
  id: string;
  dossierId: string;
  medecin: string;
  cabinet: string | null;
  statut: "EN_ATTENTE" | "ACCEPTEE" | "REFUSEE";
  createdAt: string | null;
};

const STATUS_LABELS = {
  EN_ATTENTE: "En attente de votre décision",
  ACCEPTEE: "Acceptée",
  REFUSEE: "Refusée",
};

async function chargerDossiers(
  pageDemandes: number,
  pageDossiers: number,
  size: number
): Promise<{
  demandes: PageResponse<Demande>;
  dossiers: PageResponse<DossierMedical>;
}> {
  const [demandes, dossiers] = await Promise.all([
    api.get<unknown>("/patient/dossiers/demandes/page", {
      params: { page: pageDemandes, size },
    }),
    api.get<unknown>("/patient/dossiers/page", {
      params: { page: pageDossiers, size },
    }),
  ]);
  return {
    demandes: normaliserPage<Demande>(demandes.data),
    dossiers: normaliserPage<DossierMedical>(dossiers.data),
  };
}

export function PatientDossiers() {
  const [demandesPage, setDemandesPage] = useState<PageResponse<Demande>>({
    content: [],
    page: 0,
    size: 20,
    total: 0,
    totalPages: 0,
  });
  const [dossiersPage, setDossiersPage] = useState<PageResponse<DossierMedical>>({
    content: [],
    page: 0,
    size: 20,
    total: 0,
    totalPages: 0,
  });
  const [demandesTarget, setDemandesTarget] = useState(0);
  const [dossiersTarget, setDossiersTarget] = useState(0);
  const [size, setSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    chargerDossiers(demandesTarget, dossiersTarget, size).then((result) => {
      if (active) {
        setDemandesPage(result.demandes);
        setDossiersPage(result.dossiers);
      }
    }).catch((cause: unknown) => {
      if (active) setError(extractApiErrorMessage(cause, "Impossible de charger vos dossiers."));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [version, demandesTarget, dossiersTarget, size]);

  function actualiser() {
    setLoading(true);
    setError(null);
    setVersion((value) => value + 1);
  }

  function changerTaille(nouvelleTaille: number) {
    setLoading(true);
    setSize(nouvelleTaille);
    setDemandesTarget(0);
    setDossiersTarget(0);
  }

  async function decider(id: string, accepter: boolean) {
    setBusy(id);
    try {
      await api.patch(`/patient/dossiers/demandes/${id}/${accepter ? "accepter" : "refuser"}`);
      const result = await chargerDossiers(demandesTarget, dossiersTarget, size);
      setDemandesPage(result.demandes);
      setDossiersPage(result.dossiers);
      toast.success(accepter ? "Le dossier est maintenant rattaché à votre compte." : "La demande a été refusée.");
    } catch (cause) {
      toast.error(extractApiErrorMessage(cause, "Impossible de traiter cette demande. Actualisez la liste."));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-medos-navy">Mes dossiers médicaux</h1>
          <p className="mt-2 max-w-2xl text-sm text-medos-slate">
            Votre médecin peut vous proposer un dossier par email. Acceptez la demande pour le rattacher à votre compte et le consulter.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={actualiser} disabled={loading || busy !== null}>
          <RefreshCw className="h-4 w-4" /> Actualiser
        </Button>
      </header>

      {loading ? (
        <p className="flex items-center gap-2 py-10 text-sm text-medos-slate" role="status">
          <Loader2 className="h-4 w-4 animate-spin" /> Chargement de vos dossiers…
        </p>
      ) : error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>
      ) : (
        <>
          <section className="rounded-xl border border-medos-line bg-white p-5">
            <h2 className="font-semibold text-medos-navy">Demandes de rattachement</h2>
            <p className="mt-1 text-xs text-medos-slate">Vérifiez le nom du médecin avant de donner votre accord.</p>
            {demandesPage.content.length === 0 ? (
              <p className="py-6 text-sm text-medos-slate">Vous n’avez aucune demande.</p>
            ) : (
              <ul className="mt-4 divide-y divide-medos-line">
                {demandesPage.content.map((demande) => (
                  <li key={demande.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                    <div>
                      <p className="text-sm font-medium text-medos-navy">Dr {demande.medecin}</p>
                      <p className="mt-1 text-xs text-medos-slate">
                        {demande.cabinet ?? "Cabinet médical"}
                        {demande.createdAt ? ` · ${new Date(demande.createdAt).toLocaleDateString("fr-FR")}` : ""}
                      </p>
                      <p className="mt-1 text-xs font-medium text-medos-slate">{STATUS_LABELS[demande.statut]}</p>
                    </div>
                    {demande.statut === "EN_ATTENTE" && (
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" disabled={busy !== null} onClick={() => void decider(demande.id, true)}>
                          {busy === demande.id && <Loader2 className="h-4 w-4 animate-spin" />} Accepter
                        </Button>
                        <Button size="sm" variant="secondary" disabled={busy !== null} onClick={() => void decider(demande.id, false)}>
                          Refuser
                        </Button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <DataPagination
              page={demandesPage}
              onPageChange={(page) => {
                setLoading(true);
                setDemandesTarget(page);
              }}
              onPageSizeChange={changerTaille}
              disabled={loading || busy !== null}
              libelle="demandes"
            />
          </section>

          <section className="space-y-3">
            <h2 className="font-semibold text-medos-navy">Dossiers rattachés à mon compte</h2>
            {dossiersPage.content.length === 0 && (
              <p className="rounded-xl border border-medos-line bg-white p-6 text-sm text-medos-slate">
                Aucun dossier disponible. Les nouvelles demandes apparaîtront ici après votre acceptation.
              </p>
            )}
            {dossiersPage.content.map((dossier) => (
              <details key={dossier.id} className="rounded-xl border border-medos-line bg-white p-5">
                <summary className="cursor-pointer text-sm font-semibold text-medos-navy">
                  <FileText className="mr-2 inline h-4 w-4" />
                  Dr {dossier.prenomMedecin} {dossier.nomMedecin}
                  {dossier.dateConsultation ? ` · ${new Date(dossier.dateConsultation).toLocaleDateString("fr-FR")}` : ""}
                </summary>
                <dl className="mt-5 grid gap-4 text-sm">
                  <div><dt className="font-medium text-medos-navy">Diagnostic</dt><dd className="mt-1 whitespace-pre-wrap text-medos-slate">{dossier.diagnostic || "Non renseigné"}</dd></div>
                  <div><dt className="font-medium text-medos-navy">Observations</dt><dd className="mt-1 whitespace-pre-wrap text-medos-slate">{dossier.observation || "Non renseignées"}</dd></div>
                  <div><dt className="font-medium text-medos-navy">Traitement</dt><dd className="mt-1 whitespace-pre-wrap text-medos-slate">{dossier.traitement || "Non renseigné"}</dd></div>
                </dl>
                <div className="mt-5 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-medos-teal">
                    Documents du dossier
                  </h3>
                  <DocumentList documents={dossier.documents} />
                </div>
              </details>
            ))}
            <DataPagination
              page={dossiersPage}
              onPageChange={(page) => {
                setLoading(true);
                setDossiersTarget(page);
              }}
              onPageSizeChange={changerTaille}
              disabled={loading || busy !== null}
              libelle="dossiers"
            />
          </section>
        </>
      )}
    </div>
  );
}
