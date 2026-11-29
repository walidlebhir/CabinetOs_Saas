"use client";

import { useParams } from "next/navigation";
import { SuperAdminCabinetDetailView } from "@/components/admin/super-admin/cabinet-detail";

export default function SuperAdminCabinetDetailPage() {
  const params = useParams<{ cabinetId: string }>();
  const cabinetId = params?.cabinetId;

  if (!cabinetId) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-medos-slate">
        Cabinet introuvable.
      </div>
    );
  }

  return <SuperAdminCabinetDetailView cabinetId={cabinetId} />;
}
