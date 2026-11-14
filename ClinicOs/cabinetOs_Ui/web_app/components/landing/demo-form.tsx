"use client";

import { useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  LockKeyhole,
  Phone,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const LABEL_CLASS =
  "mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground";

const SELECT_CLASS =
  "h-11 w-full rounded-lg border border-medos-line bg-white px-3 text-sm text-medos-ink outline-none transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40";

const TIME_SLOTS = [
  "Matin (8h – 12h)",
  "Après-midi (12h – 18h)",
  "Fin de journée (18h – 20h)",
];

export function DemoForm() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
    toast.success("Votre demande de démo a bien été envoyée.", {
      description: "Notre équipe vous recontacte sous 24 h ouvrées.",
    });
  };

  return (
    <div className="rounded-2xl border border-medos-line bg-card p-5 shadow-[0_30px_80px_-30px_rgba(6,59,92,0.35)] sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-medos-teal/12 text-medos-teal-dark dark:text-medos-teal">
          <CalendarCheck className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-bold tracking-tight text-foreground">
            {sent ? "Demande envoyée" : "Réserver une démonstration"}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {sent
              ? "Merci ! Notre équipe vous recontacte rapidement."
              : "30 min en visio · Sans engagement"}
          </p>
        </div>
        {!sent && (
          <span className="ml-auto hidden shrink-0 items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 sm:inline-flex">
            <span className="medos-live-dot h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Dispo
          </span>
        )}
      </div>

      {sent ? (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-5 py-8 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <p className="mt-4 text-sm font-semibold text-foreground">
            C&rsquo;est noté, merci !
          </p>
          <p className="mt-1 max-w-[16rem] text-xs leading-relaxed text-muted-foreground">
            Un expert MedOS vous propose un créneau par email dans les
            24 prochaines heures.
          </p>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="mt-4 text-xs font-semibold text-medos-teal-dark underline-offset-4 hover:underline dark:text-medos-teal"
          >
            Envoyer une autre demande
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="demo-name" className={LABEL_CLASS}>
                Nom complet
              </label>
              <Input
                id="demo-name"
                name="name"
                autoComplete="name"
                placeholder="Dr. Amine Benali"
                required
              />
            </div>
            <div>
              <label htmlFor="demo-phone" className={LABEL_CLASS}>
                Téléphone
              </label>
              <Input
                id="demo-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+33 6 12 34 56 78"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="demo-email" className={LABEL_CLASS}>
              Email professionnel
            </label>
            <Input
              id="demo-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="vous@cabinet.fr"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="demo-structure" className={LABEL_CLASS}>
                Établissement
              </label>
              <select
                id="demo-structure"
                name="structure"
                className={SELECT_CLASS}
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Sélectionner
                </option>
                <option value="cabinet">Cabinet individuel</option>
                <option value="groupe">Cabinet de groupe</option>
                <option value="clinique">Clinique</option>
                <option value="centre">Centre de santé</option>
              </select>
            </div>
            <div>
              <label htmlFor="demo-size" className={LABEL_CLASS}>
                Praticiens
              </label>
              <select
                id="demo-size"
                name="size"
                className={SELECT_CLASS}
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Sélectionner
                </option>
                <option value="1-2">1 à 2</option>
                <option value="3-10">3 à 10</option>
                <option value="11-30">11 à 30</option>
                <option value="30+">Plus de 30</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="demo-date" className={LABEL_CLASS}>
                Date souhaitée
              </label>
              <Input id="demo-date" name="date" type="date" required />
            </div>
            <div>
              <label htmlFor="demo-slot" className={LABEL_CLASS}>
                Créneau
              </label>
              <select
                id="demo-slot"
                name="slot"
                className={SELECT_CLASS}
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Choisir
                </option>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button type="submit" className="group mt-1 w-full">
            Confirmer ma demande
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-center text-[10px] text-muted-foreground">
            <LockKeyhole className="h-3 w-3" />
            Vos données restent confidentielles et sécurisées.
          </p>
        </form>
      )}

      <div className="mt-4 border-t border-border pt-3">
        <a
          href="tel:+33184802020"
          className="flex items-center justify-center gap-2 text-xs text-muted-foreground transition-colors hover:text-medos-teal-dark dark:hover:text-medos-teal"
        >
          <Phone className="h-3.5 w-3.5" />
          Ou appelez-nous au{" "}
          <span className="font-semibold text-foreground">+33 1 84 80 20 20</span>
        </a>
      </div>
    </div>
  );
}
