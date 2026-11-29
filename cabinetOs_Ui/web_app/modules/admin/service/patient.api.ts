import { api } from "@/lib/api";
import type { PatientAccount, PatientAccountPayload } from "@/modules/admin/schema/types";

// Cree un compte patient (admin cabinet) — mot de passe genere et envoye par email
export async function createPatientAccount(
  payload: PatientAccountPayload
): Promise<PatientAccount> {
  const response = await api.post<PatientAccount>(
    "/Admin/api/patient/account/create",
    payload
  );
  return response.data;
}
