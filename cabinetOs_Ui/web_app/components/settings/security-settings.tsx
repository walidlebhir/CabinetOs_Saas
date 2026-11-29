"use client";

import { useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { changeMyPassword } from "@/modules/auth/service/account.api";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";

type PasswordFieldProps = {
  id: string;
  label: string;
  placeholder: string;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
};

function PasswordField({
  id,
  label,
  placeholder,
  autoComplete,
  value,
  onChange,
  visible,
  onToggle,
}: PasswordFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-medos-navy"
      >
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="pr-11"
        />
        <button
          type="button"
          aria-label={
            visible ? "Masquer le mot de passe" : "Afficher le mot de passe"
          }
          onClick={onToggle}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-medos-slate transition-colors hover:text-medos-teal"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

export function SecuritySettings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Veuillez remplir tous les champs.");
      return;
    }
    if (newPassword.length < 6) {
      setError("Le nouveau mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("Le nouveau mot de passe doit être différent de l'actuel.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("La confirmation ne correspond pas au nouveau mot de passe.");
      return;
    }

    setIsSubmitting(true);
    try {
      const message = await changeMyPassword({ currentPassword, newPassword });
      toast.success(message || "Mot de passe modifié avec succès.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        extractApiErrorMessage(err, "Impossible de modifier le mot de passe.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-medos-line bg-medos-panel shadow-sm">
      <header className="border-b border-medos-line px-6 py-5">
        <h2 className="text-lg font-bold text-medos-navy">Sécurité</h2>
        <p className="mt-1 text-sm text-medos-slate">
          Modifiez le mot de passe de votre compte. Il doit contenir au moins 6
          caractères.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="max-w-xl space-y-4 p-6">
        <PasswordField
          id="current-password"
          label="Mot de passe actuel"
          placeholder="••••••••"
          autoComplete="current-password"
          value={currentPassword}
          onChange={setCurrentPassword}
          visible={showPasswords}
          onToggle={() => setShowPasswords((v) => !v)}
        />
        <PasswordField
          id="new-password"
          label="Nouveau mot de passe"
          placeholder="••••••••"
          autoComplete="new-password"
          value={newPassword}
          onChange={setNewPassword}
          visible={showPasswords}
          onToggle={() => setShowPasswords((v) => !v)}
        />
        <PasswordField
          id="confirm-password"
          label="Confirmer le nouveau mot de passe"
          placeholder="••••••••"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          visible={showPasswords}
          onToggle={() => setShowPasswords((v) => !v)}
        />

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <KeyRound className="h-4 w-4" />
          )}
          {isSubmitting ? "Modification…" : "Modifier le mot de passe"}
        </Button>
      </form>
    </section>
  );
}
