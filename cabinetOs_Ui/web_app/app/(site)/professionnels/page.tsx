import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { ServicesSection } from "@/components/landing/services-section";
import { MarketingSections, MarketingCTA, MarketingPillars } from "@/components/landing/marketing-sections";
export const metadata: Metadata = { title: "MedOS — La plateforme de votre cabinet médical", description: "Centralisez les rendez-vous, le planning, les dossiers patients et votre équipe avec MedOS, la plateforme SaaS des cabinets médicaux." };
export default function Page() { return <div className="saas-marketing"><Hero/><MarketingPillars/><ServicesSection/><MarketingSections/><MarketingCTA/></div> }
