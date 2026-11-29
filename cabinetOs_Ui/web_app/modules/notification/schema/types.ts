export type NotificationItem = {
  id: number;
  type: string;
  titre: string;
  message: string;
  lu: boolean;
  dateEnvoi: string | null;
  dateLecture: string | null;
  canal: string;
  status: string;
  destinataireId: string | null;
  destinataireNom: string | null;
  cabinetId: string | null;
};

export type NotificationPublishPayload = {
  titre: string;
  message: string;
};