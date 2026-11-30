import { redirect } from "next/navigation";
export default async function Page({params}: {params:Promise<{cabinetId:string}>}) {
 const {cabinetId}=await params;
 redirect(`/espace-patient/cabinets/${encodeURIComponent(cabinetId)}`);
}
