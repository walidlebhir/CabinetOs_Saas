"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Loader2,
  Mail,
  Power,
  RotateCw,
  Save,
  Server,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import {
  configureCabinetEmail,
  deactivateCabinetEmail,
  getCabinetEmailConfig,
  updateCabinetEmail,
} from "@/modules/cabinet/service/cabinet.api";
import type { CabinetEmailConfig } from "@/modules/cabinet/schema/types";
import { useSelectedCabinet } from "./use-selected-cabinet";

type Phase = "loading" | "ready" | "refreshing";

type FormState = {
  smtpHost: string;
  smtpPort: string;
  username: string;
  password: string;
  fromName: string;
  enabled: boolean;
};

const emptyForm: FormState = {
  smtpHost: "",
  smtpPort: "587",
  username: "",
  password: "",
  fromName: "",
  enabled: true,
};

function toForm(config: CabinetEmailConfig): FormState {
  return {
    smtpHost: config.smtpHost ?? "",
    smtpPort:
      config.smtpPort === null || config.smtpPort === undefined
        ? "587"
        : String(config.smtpPort),
    username: config.username ?? "",
    password: "",
    fromName: config.fromName ?? "",
    enabled: config.enabled || !config.smtpHost,
  };
}

function isConfigured(config: CabinetEmailConfig | null): boolean {
  return Boolean(config?.smtpHost && config.smtpHost.trim());
}

export function CabinetEmailConfig() {
  const cabinet = useSelectedCabinet();
  const cabinetId = cabinet?.id ?? null;

  const [config, setConfig] = useState<CabinetEmailConfig | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [phase, setPhase] = useState<Phase>("loading");
  const [loadedCabinetId, setLoadedCabinetId] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const isLoading =
    phase === "loading" ||
    (cabinetId !== null && loadedCabinetId !== cabinetId);

  const applyConfig = useCallback((next: CabinetEmailConfig) => {
    setConfig(next);
    setForm(toForm(next));
  }, []);

  useEffect(() => {
    if (!cabinetId) return;
    let cancelled = false;
    getCabinetEmailConfig(cabinetId)
      .then((data) => {
        if (cancelled) return;
        applyConfig(data);
        setHasError(false);
      })
      .catch(() => {
        if (cancelled) return;
        setHasError(true);
      })
      .finally(() => {
        if (!cancelled) {
          setLoadedCabinetId(cabinetId);
          setPhase("ready");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [cabinetId, applyConfig]);

  const handleRefresh = useCallback(async () => {
    if (!cabinetId) return;
    setPhase("refreshing");
    try {
      const data = await getCabinetEmailConfig(cabinetId);
      applyConfig(data);
      setHasError(false);
      toast.success("Configuration email actualisée.");
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible de charger la configuration email."
        )
      );
    } finally {
      setPhase("ready");
    }
  }, [cabinetId, applyConfig]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cabinetId) return;

    const smtpHost = form.smtpHost.trim();
    const username = form.username.trim();
    const password = form.password;
    const port = Number.parseInt(form.smtpPort, 10);
    const existing = isConfigured(config);

    if (smtpHost.length < 3) {
      toast.error("Le serveur SMTP est obligatoire.");
      return;
    }
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      toast.error("Le port SMTP doit être un nombre entre 1 et 65535.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username)) {
      toast.error("Le nom d'utilisateur SMTP doit être une adresse email valide.");
      return;
    }
    if (!existing && !password.trim()) {
      toast.error("Le mot de passe SMTP est obligatoire à la première configuration.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        smtpHost,
        smtpPort: port,
        username,
        password: password.trim() ? password : null,
        fromName: form.fromName.trim(),
        enabled: form.enabled,
      };
      const saved = existing
        ? await updateCabinetEmail(cabinetId, payload)
        : await configureCabinetEmail(cabinetId, payload);
      applyConfig(saved);
      toast.success(
        form.enabled
          ? "Configuration email enregistrée."
          : "Configuration email enregistrée (envoi désactivé)."
      );
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible d'enregistrer la configuration email."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivate = async () => {
    if (!cabinetId) return;
    setIsDeactivating(true);
    try {
      const saved = await deactivateCabinetEmail(cabinetId);
      applyConfig(saved);
      toast.success("Envoi via le SMTP du cabinet désactivé.");
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Impossible de désactiver l'envoi par le cabinet."
        )
      );
    } finally {
      setIsDeactivating(false);
    }
  };

  if (!cabinetId) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
          <Building2 className="h-5 w-5 text-medos-teal" />
        </span>
        <h3 className="mt-4 text-lg font-bold text-medos-navy">
          Aucun cabinet sélectionné
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-medos-slate">
          Sélectionnez un cabinet depuis la barre en haut pour configurer ses
          paramètres d&apos;envoi d&apos;email.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-72 animate-pulse rounded-lg bg-medos-line/60" />
        <div className="h-64 animate-pulse rounded-2xl border border-medos-line bg-white" />
      </div>
    );
  }

  const enabled = config?.enabled ?? false;
  const configured = isConfigured(config);
  const labelClass = "mb-1.5 block text-sm font-medium text-medos-navy";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-medos-teal">
            Configuration
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-medos-navy sm:text-3xl">
            Email du cabinet
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-medos-slate">
            Configurez le serveur SMTP utilisé pour envoyer les emails de{" "}
            <span className="font-semibold text-medos-navy">{cabinet?.nom}</span>{" "}
            à ses patients. Sans configuration, les emails passent par le serveur
            de la plateforme.
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => void handleRefresh()}
          disabled={phase === "refreshing"}
        >
          <RotateCw
            className={
              phase === "refreshing" ? "h-4 w-4 animate-spin" : "h-4 w-4"
            }
          />
          Actualiser
        </Button>
      </div>

      <div
        className={
          enabled && configured
            ? "flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4"
            : "flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4"
        }
      >
        <span
          className={
            enabled && configured
              ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700"
              : "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700"
          }
        >
          {enabled && configured ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Mail className="h-4 w-4" />
          )}
        </span>
        <div>
          <p className="text-sm font-semibold text-medos-navy">
            {enabled && configured
              ? "Envoi via le SMTP du cabinet activé"
              : configured
                ? "Envoi via le SMTP du cabinet désactivé"
                : "Aucune configuration email"}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-medos-slate">
            {enabled && configured
              ? "Les emails destinés aux patients sont envoyés depuis l'adresse du cabinet."
              : "Les emails destinés aux patients sont envoyés depuis le serveur de la plateforme ClinicOs."}
          </p>
        </div>
      </div>

      {hasError && !configured ? (
        <div className="rounded-2xl border border-dashed border-medos-line bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-medos-navy">
            Impossible de charger la configuration email de ce cabinet.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => void handleRefresh()}
            disabled={phase === "refreshing"}
          >
            Réessayer
          </Button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-medos-line bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-medos-teal" />
            <h2 className="text-base font-bold text-medos-navy">
              Paramètres SMTP
            </h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="email-smtp-host" className={labelClass}>
                Serveur SMTP (hôte) *
              </label>
              <Input
                id="email-smtp-host"
                type="text"
                placeholder="smtp.gmail.com"
                maxLength={255}
                value={form.smtpHost}
                onChange={(event) =>
                  setForm({ ...form, smtpHost: event.target.value })
                }
                required
              />
            </div>
            <div>
              <label htmlFor="email-smtp-port" className={labelClass}>
                Port *
              </label>
              <Input
                id="email-smtp-port"
                type="number"
                min={1}
                max={65535}
                step={1}
                placeholder="587"
                value={form.smtpPort}
                onChange={(event) =>
                  setForm({ ...form, smtpPort: event.target.value })
                }
                required
              />
            </div>
            <div>
              <label htmlFor="email-from-name" className={labelClass}>
                Nom de l&apos;expéditeur
              </label>
              <Input
                id="email-from-name"
                type="text"
                placeholder="Cabinet Dentaire Sourire"
                maxLength={120}
                value={form.fromName}
                onChange={(event) =>
                  setForm({ ...form, fromName: event.target.value })
                }
              />
            </div>
            <div>
              <label htmlFor="email-username" className={labelClass}>
                Nom d&apos;utilisateur (email) *
              </label>
              <Input
                id="email-username"
                type="email"
                placeholder="contact@cabinet.com"
                maxLength={255}
                value={form.username}
                onChange={(event) =>
                  setForm({ ...form, username: event.target.value })
                }
                required
              />
            </div>
            <div>
              <label htmlFor="email-password" className={labelClass}>
                Mot de passe SMTP {configured ? "" : "*"}
              </label>
              <Input
                id="email-password"
                type="password"
                autoComplete="new-password"
                placeholder={
                  configured ? "Laisser vide pour conserver" : "••••••••"
                }
                maxLength={255}
                value={form.password}
                onChange={(event) =>
                  setForm({ ...form, password: event.target.value })
                }
                required={!configured}
              />
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-lg border border-medos-line bg-medos-mist/50 px-4 py-3">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-medos-line text-medos-teal focus:ring-medos-teal"
              checked={form.enabled}
              onChange={(event) =>
                setForm({ ...form, enabled: event.target.checked })
              }
            />
            <span>
              <span className="block text-sm font-medium text-medos-navy">
                Utiliser ce serveur SMTP pour les envois au nom du cabinet
              </span>
              <span className="mt-0.5 block text-xs text-medos-slate">
                Si désactivé, les emails retombent automatiquement sur le serveur
                de la plateforme.
              </span>
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-3 pt-5">
            <Button type="submit" disabled={isSubmitting || isDeactivating}>
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isSubmitting ? "Enregistrement…" : "Enregistrer"}
            </Button>
            {enabled && (
              <Button
                variant="secondary"
                onClick={() => void handleDeactivate()}
                disabled={isSubmitting || isDeactivating}
              >
                {isDeactivating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Power className="h-4 w-4" />
                )}
                {isDeactivating ? "Désactivation…" : "Désactiver l'envoi"}
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
