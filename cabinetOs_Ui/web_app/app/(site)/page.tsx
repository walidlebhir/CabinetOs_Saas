import type { Metadata } from "next";
import { PatientHome } from "@/components/public/patient-home";
export const metadata: Metadata = {title:"MedOS Patient — Votre espace santé",description:"Découvrez MedOS Patient et créez votre compte pour accéder aux cabinets, aux rendez-vous et à votre suivi médical."};
export default function Page() { return <PatientHome/> }
