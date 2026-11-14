import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const BENEFITS = [
  "Essai gratuit de 14 jours",
  "Sans engagement, sans carte bancaire",
  "Accompagnement à la mise en route",
];

export function RegisterSection() {
  return (
    <section
      id="inscription"
      className="relative scroll-mt-28 overflow-hidden bg-background pb-20 sm:pb-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-medos-teal/8 blur-[130px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card p-6 shadow-sm sm:p-10 lg:p-12">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="medos-grid absolute inset-0 opacity-50" />
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-medos-teal/10 blur-[90px]" />
            <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-medos-indigo/8 blur-[100px]" />
          </div>

          <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_0.95fr] lg:gap-14">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-medos-teal/20 bg-medos-teal/8 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-medos-teal-dark dark:text-medos-teal">
                <Sparkles className="h-3 w-3" />
                Inscription client
              </span>

              <h2 className="mt-5 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl">
                Créez votre espace cabinet{" "}
                <span className="medos-gradient-text">en quelques minutes.</span>
              </h2>

              <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
                Rejoignez les cabinets qui centralisent leur agenda, leurs
                dossiers patients et leur pilotage dans MedOS.
              </p>

              <ul className="mt-6 space-y-2.5">
                {BENEFITS.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-center gap-2.5 text-sm font-medium text-foreground"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-medos-teal" />
                    {benefit}
                  </li>
                ))}
              </ul>

              <p className="mt-6 text-xs text-muted-foreground">
                Déjà un compte ?{" "}
                <a
                  href="/login"
                  className="font-semibold text-medos-teal-dark underline-offset-4 hover:underline dark:text-medos-teal"
                >
                  Se connecter
                </a>
              </p>
            </div>

            <div className="grid gap-3.5">
              <div className="group rounded-2xl border border-border bg-background/80 p-5 shadow-sm backdrop-blur transition-all duration-300 hover:border-medos-teal/35 hover:shadow-md">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-medos-teal/12 text-medos-teal-dark dark:text-medos-teal">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-foreground">
                      Espace cabinet
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Pour les médecins, secrétaires et responsables de cabinet
                      ou de clinique.
                    </p>
                  </div>
                </div>
                <Button href="/cabinet/register" className="group/btn mt-4 w-full">
                  Créer un compte cabinet
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
                </Button>
              </div>

              <div className="group rounded-2xl border border-border bg-background/80 p-5 shadow-sm backdrop-blur transition-all duration-300 hover:border-medos-teal/35 hover:shadow-md">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-medos-indigo/10 text-medos-indigo">
                    <UserPlus className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-foreground">
                      Espace patient
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Pour réserver vos rendez-vous et suivre vos documents
                      médicaux en ligne.
                    </p>
                  </div>
                </div>
                <Button
                  href="/register"
                  variant="secondary"
                  className="group/btn mt-4 w-full"
                >
                  Créer un compte patient
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
                </Button>
              </div>

              <p className="flex items-center justify-center gap-1.5 text-center text-[10px] text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-medos-teal" />
                Données hébergées en France, conformes RGPD.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
