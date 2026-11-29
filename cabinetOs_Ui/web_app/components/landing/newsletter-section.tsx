import { Mail, ShieldCheck, Sparkles } from "lucide-react";
import { NewsletterForm } from "@/components/landing/newsletter-form";

export function NewsletterSection() {
  return (
    <section id="newsletter" className="scroll-mt-28 bg-background pb-20 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(115deg,#0E6655_0%,#117A65_48%,#2FAF96_100%)] px-6 py-10 shadow-[0_30px_80px_-30px_rgba(17,122,101,0.5)] sm:px-10 sm:py-12 lg:px-14">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="medos-dot-grid absolute inset-0 opacity-20" />
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[28px] border-white/10" />
            <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full border-[36px] border-white/8" />
            <div className="absolute right-1/3 top-0 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
          </div>

          <div className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur">
                <Sparkles className="h-3 w-3" />
                Newsletter MedOS
              </span>
              <h2 className="mt-4 max-w-xl text-balance text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                Restez informé de nos conseils santé &amp; actualités.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#E8F8F5]/80">
                Bonnes pratiques, nouveautés produit et retours d&rsquo;expérience
                de cabinets comme le vôtre. Un email utile, une fois par mois.
              </p>
            </div>

            <div>
              <NewsletterForm />
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#E8F8F5]/70">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Pas de spam, désinscription en 1 clic
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  12 000+ abonnés
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
