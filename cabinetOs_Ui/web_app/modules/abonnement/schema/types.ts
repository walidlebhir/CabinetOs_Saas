export type StatutAbonnement = "ACTIF" | "SUSPENDU" | "ANNULE" | "EXPIRE";

export type StatutPaiement =
  | "EN_ATTENTE"
  | "PAYE"
  | "ECHEC"
  | "REMBOURSE";

export type Periode = "MENSUEL" | "ANNUEL";

export type Abonnement = {
  id: string;
  cabinetId: string;
  planCode: string;
  planNom: string;
  status: StatutAbonnement;
  montant: number;
  devise: string;
  dateDebut: string;
  dateFin: string | null;
  dateAnnulation: string | null;
  prochainFacturation: string | null;
};

export type PlanAbonnement = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  prixMensuel: number;
  prixAnnuel: number;
  maxSecretaires: number;
  maxPatient: number;
  maxRdvMensuels: number;
  fonctionnalites: string | null;
  actif: boolean;
};

export type Paiement = {
  id: string;
  abonnementId: string | null;
  cabinetId: string | null;
  stripePaymentId: string | null;
  montant: number;
  devis: string | null;
  status: StatutPaiement;
  datePaiement: string;
};

export type QuotaLigne = {
  code: string;
  libelle: string;
  utilise: number;
  limite: number;
};

export type QuotaUsage = {
  cabinetId: string;
  planCode: string;
  lignes: QuotaLigne[];
};

export type ChangerPlanPayload = {
  planId: string;
  periode: Periode;
};

export type AbonnementMessage = {
  message: string;
  abonnementId: string;
};

export const CODE_PLAN_GRATUIT = "GRATUIT";

export function abonnementStatusLabel(status: StatutAbonnement): string {
  const labels: Record<StatutAbonnement, string> = {
    ACTIF: "Actif",
    SUSPENDU: "Suspendu",
    ANNULE: "Annulé",
    EXPIRE: "Expiré",
  };
  return labels[status];
}

export function paiementStatusLabel(status: StatutPaiement): string {
  const labels: Record<StatutPaiement, string> = {
    PAYE: "Payé",
    EN_ATTENTE: "En attente",
    ECHEC: "Échec",
    REMBOURSE: "Remboursé",
  };
  return labels[status];
}

export function periodeLabel(periode: Periode): string {
  return periode === "ANNUEL" ? "annuel" : "mensuel";
}

/** Une limite à 0 signifie "illimité" côté métier. */
export function isIllimite(limite: number): boolean {
  return limite === 0;
}
