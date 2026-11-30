import { ArrowRight, Building2, Check, Layers3, CalendarCheck, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { DashboardMockup } from "@/components/mockups/dashboard-mockup";

export function Hero({ cabinet = false }: { cabinet?: boolean }) {
 return <section id="accueil" className="saas-hero relative isolate overflow-hidden pb-16 pt-32 sm:pb-24 sm:pt-40">
  <div aria-hidden className="saas-orb saas-orb-one"/><div aria-hidden className="saas-orb saas-orb-two"/>
  <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
   <div className="mx-auto max-w-4xl text-center">
    <Reveal><span className="saas-eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-medos-cyan"/> {cabinet ? "Pensé pour votre cabinet" : "Le quotidien médical, simplement connecté"}</span>
    <h1 className="mt-7 text-balance text-4xl font-semibold leading-[1.1] tracking-[-.045em] text-medos-navy sm:text-6xl lg:text-7xl">{cabinet ? "Votre cabinet avance." : "Moins de tâches."}<br/><span className="medos-gradient-text">{cabinet ? "Votre équipe aussi." : "Plus de temps pour soigner."}</span></h1>
    <p className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-relaxed text-medos-slate sm:text-lg">{cabinet ? "Un seul espace pour coordonner l’accueil, les praticiens et le suivi des patients. MedOS accompagne l’organisation de votre cabinet, au fil de chaque journée." : "Rendez-vous, dossiers patients et travail d’équipe : MedOS réunit les services de votre cabinet dans une plateforme claire, pensée pour les professionnels de santé."}</p></Reveal>
    <Reveal delay={100}><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Button href="/cabinet/register" size="lg"><Building2 className="h-4 w-4" aria-hidden/>Créer mon espace cabinet <ArrowRight className="h-4 w-4"/></Button><Button href="#services" variant="secondary" size="lg">Explorer les services</Button></div><div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-medos-slate">{["Agenda centralisé","Espaces par rôle","Suivi des patients"].map(x=><span key={x} className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-medos-teal"/>{x}</span>)}</div></Reveal>
   </div>
   <Reveal delay={180} className="relative mx-auto mt-14 max-w-5xl sm:mt-16">
    <div className="saas-product-window"><div className="flex items-center gap-2 border-b border-medos-line bg-card px-4 py-3"><span aria-hidden className="flex gap-1.5">{[1,2,3].map(x=><span key={x} className="h-2 w-2 rounded-full bg-medos-line"/>)}</span><span className="mx-auto flex items-center gap-2 text-[11px] font-medium text-medos-slate"><Layers3 className="h-3.5 w-3.5"/> Votre cabinet, dans un seul espace</span></div><div className="overflow-x-auto bg-card p-2 sm:p-4"><div className="min-w-[650px]"><DashboardMockup/></div></div></div>
    <div className="saas-floating-note absolute -left-6 top-24 hidden items-center gap-3 rounded-2xl border border-medos-line bg-card p-4 shadow-lg lg:flex"><span className="rounded-xl bg-medos-frost p-2.5 text-medos-teal"><CalendarCheck className="h-5 w-5"/></span><div><p className="text-xs font-semibold text-medos-navy">Un agenda partagé</p><p className="mt-1 text-[11px] text-medos-slate">Une équipe synchronisée</p></div></div>
    <div className="saas-floating-note absolute -right-5 bottom-24 hidden items-center gap-3 rounded-2xl border border-medos-line bg-card p-4 shadow-lg lg:flex" style={{animationDelay:"-3s"}}><UsersRound className="h-5 w-5 text-medos-teal"/><span className="text-xs font-medium text-medos-navy">Médecins · Secrétaires · Patients</span></div>
    <p className="mt-4 text-center text-[11px] text-medos-slate">Illustration de la plateforme · données fictives</p>
   </Reveal>
  </div>
 </section>;
}
