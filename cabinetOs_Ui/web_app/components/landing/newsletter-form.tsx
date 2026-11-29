"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubscribed(true);
    toast.success("Inscription confirmée.", {
      description: "Vous recevrez nos prochains conseils santé & produit.",
    });
  };

  if (subscribed) {
    return (
      <div className="flex min-h-[3.75rem] items-center justify-center gap-2 rounded-xl bg-[#ffffff] px-4 py-3 text-sm font-semibold text-[#0E6655] shadow-lg shadow-black/10">
        <CheckCircle2 className="h-4 w-4" />
        Merci, votre inscription est confirmée.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-1.5 rounded-xl bg-[#ffffff] p-1.5 shadow-lg shadow-black/10 sm:flex-row"
    >
      <label htmlFor="newsletter-email" className="sr-only">
        Votre adresse email
      </label>
      <input
        id="newsletter-email"
        type="email"
        name="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Votre adresse email"
        className="h-11 min-w-0 flex-1 rounded-lg bg-transparent px-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
      />
      <button
        type="submit"
        className="h-11 shrink-0 rounded-lg bg-[#0B1F1B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#15342D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        S&rsquo;abonner
      </button>
    </form>
  );
}
