import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { TrustBanner } from "@/components/landing/trust-banner";
import { ServicesSection } from "@/components/landing/services-section";
import { PlatformSection } from "@/components/landing/platform-section";
import { TestimonialsSection } from "@/components/landing/testimonials-section";
import { NewsletterSection } from "@/components/landing/newsletter-section";
import { RegisterSection } from "@/components/landing/register-section";

export const metadata: Metadata = {
  title: "MedOS — La plateforme de gestion de votre cabinet médical",
  description:
    "MedOS centralise rendez-vous, dossiers patients, facturation et pilotage dans une plateforme simple, sécurisée et pensée pour les cabinets médicaux et cliniques.",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBanner />
      <ServicesSection />
      <PlatformSection />
      <TestimonialsSection />
      <NewsletterSection />
      <RegisterSection />
    </>
  );
}
