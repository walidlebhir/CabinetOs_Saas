"use client";

import { useEffect, useState } from "react";
import {
  BellRing,
  Building2,
  Check,
  Loader2,
  Megaphone,
  RotateCw,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SlideOverPanel } from "@/components/admin/slide-over-panel";
import { useSelectedCabinet } from "@/components/admin/use-selected-cabinet";
import { extractApiErrorMessage } from "@/modules/auth/service/api-error";
import {
  getMesNotifications,
  getNotificationsDuCabinet,
  marquerNotificationLue,
  publierNotification,
  supprimerMaNotification,
  supprimerNotificationDuCabinet,
} from "@/modules/notification/service/notification.api";
import type { NotificationItem } from "@/modules/notification/schema/types";
import { cn } from "@/lib/utils";

type LoadPhase = "loading" | "ready" | "refreshing";
type Mode = "admin" | "team";

const TYPE_LABELS: Record<string, string> = {
  RDV_CREE: "Nouveau rendez-vous",
  RDV_CONFIRMATION: "Rendez-vous",
  RDV_REPORTE: "Rendez-vous reporté",
  RAPPEL: "Rappel",
  ANNULATION: "Annulation",
  COMPTE_CREE: "Compte",
  ACTIVITE_MEDECIN: "Activité médecin",
  PUBLICATION: "Cabinet",
};

const TYPE_STYLES: Record<string, string> = {
  RDV_CREE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  RDV_CONFIRMATION: "bg-sky-50 text-sky-700 border-sky-200",
  RDV_REPORTE: "bg-indigo-50 text-indigo-700 border-indigo-200",
  RAPPEL: "bg-amber-50 text-amber-700 border-amber-200",
  ANNULATION: "bg-rose-50 text-rose-700 border-rose-200",
  COMPTE_CREE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  ACTIVITE_MEDECIN: "bg-violet-50 text-violet-700 border-violet-200",
  PUBLICATION: "bg-medos-frost text-medos-teal-dark border-medos-teal/30",
};

function typeLabel(type: string): string {
  return TYPE_LABELS[type] ?? type;
}

function typeStyle(type: string): string {
  return TYPE_STYLES[type] ?? "bg-medos-frost text-medos-teal-dark border-medos-teal/30";
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function NotificationsManager({ mode }: { mode: Mode }) {
  const cabinet = useSelectedCabinet();
  const cabinetId = mode === "admin" ? (cabinet?.id ?? null) : null;

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [phase, setPhase] = useState<LoadPhase>("loading");
  const [hasError, setHasError] = useState(false);

  const [publishOpen, setPublishOpen] = useState(false);
  const [titre, setTitre] = useState("");
  const [message, setMessage] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadData = async (silent: boolean) => {
    setPhase(silent ? "refreshing" : "loading");
    try {
      const data =
        mode === "admin" && cabinetId
          ? await getNotificationsDuCabinet(cabinetId)
          : await getMesNotifications();
      setNotifications(data);
      setHasError(false);
    } catch (error) {
      setHasError(true);
      if (!silent) {
        toast.error(
          extractApiErrorMessage(error, "Impossible de charger les notifications.")
        );
      }
    } finally {
      setPhase("ready");
    }
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data =
          mode === "admin" && cabinetId
            ? await getNotificationsDuCabinet(cabinetId)
            : await getMesNotifications();
        if (cancelled) return;
        setNotifications(data);
        setHasError(false);
      } catch {
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setPhase("ready");
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [mode, cabinetId]);

  const isLoading = phase === "loading";

  const handlePublishSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cabinetId) return;
    if (!titre.trim() || !message.trim()) {
      toast.error("Le titre et le message sont obligatoires.");
      return;
    }
    setIsPublishing(true);
    try {
      const result = await publierNotification(cabinetId, {
        titre: titre.trim(),
        message: message.trim(),
      });
      toast.success(result || "Notification publiée.");
      setTitre("");
      setMessage("");
      setPublishOpen(false);
      await loadData(true);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Impossible de publier la notification.")
      );
    } finally {
      setIsPublishing(false);
    }
  };

  const handleMarkRead = async (item: NotificationItem) => {
    if (item.lu) return;
    try {
      await marquerNotificationLue(item.id);
      setNotifications((items) =>
        items.map((n) =>
          n.id === item.id ? { ...n, lu: true, dateLecture: new Date().toISOString() } : n
        )
      );
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Impossible de marquer la notification comme lue.")
      );
    }
  };

  const handleDelete = async (item: NotificationItem) => {
    setDeletingId(item.id);
    try {
      const result =
        mode === "admin" && cabinetId
          ? await supprimerNotificationDuCabinet(item.id, cabinetId)
          : await supprimerMaNotification(item.id);
      toast.success(result || "Notification supprimée.");
      setNotifications((items) => items.filter((n) => n.id !== item.id));
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Impossible de supprimer la notification.")
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (mode === "admin" && !cabinet?.id) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
          <Building2 className="h-5 w-5 text-medos-teal" />
        </span>
        <h3 className="mt-4 text-lg font-bold text-medos-navy">
          Aucun cabinet sélectionné
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-medos-slate">
          Sélectionnez un cabinet depuis la barre en haut pour consulter et
          publier ses notifications.
        </p>
        <Button href="/admin-cabinet/parametres" className="mt-5">
          Configurer mes cabinets
        </Button>
      </div>
    );
  }

  const nonLues = notifications.filter((n) => !n.lu).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-medos-slate">
          {mode === "admin"
            ? `Cabinet : <span className="font-semibold text-medos-navy">${cabinet?.nom}</span> ·`
            : "Vos notifications ·"}{" "}
          {nonLues > 0 ? (
            <span className="font-semibold text-medos-teal">
              {nonLues} non lue{nonLues > 1 ? "s" : ""}
            </span>
          ) : notifications.length === 0 ? (
            "aucune"
          ) : (
            "tout est lu"
          )}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void loadData(true)}
            disabled={phase === "refreshing"}
          >
            <RotateCw
              className={phase === "refreshing" ? "h-4 w-4 animate-spin" : "h-4 w-4"}
            />
            Actualiser
          </Button>
          {mode === "admin" && cabinet?.id && (
            <Button size="sm" onClick={() => setPublishOpen(true)}>
              <Megaphone className="h-4 w-4" />
              Publier une notification
            </Button>
          )}
        </div>
      </div>

      {hasError && notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-medos-line bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-medos-navy">
            Impossible de charger les notifications.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => void loadData(false)}
            disabled={phase === "refreshing"}
          >
            Réessayer
          </Button>
        </div>
      ) : isLoading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-medos-line bg-white" />
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-medos-line bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-medos-frost">
            <BellRing className="h-5 w-5 text-medos-teal" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-medos-navy">
            Aucune notification
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-medos-slate">
            {mode === "admin"
              ? "Publiez votre première notification à destination de votre équipe."
              : "Vous recevrez ici les notifications publiées par votre cabinet."}
          </p>
          {mode === "admin" && cabinet?.id && (
            <Button onClick={() => setPublishOpen(true)} className="mt-5">
              <Megaphone className="h-4 w-4" />
              Publier une notification
            </Button>
          )}
        </div>
      ) : (
        <section className="rounded-2xl border border-medos-line bg-white shadow-sm">
          <header className="flex items-center justify-between gap-3 border-b border-medos-line px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-medos-navy">Centre de notification</h2>
              <p className="text-xs text-medos-slate">
                {notifications.length} notification{notifications.length > 1 ? "s" : ""}
              </p>
            </div>
          </header>
          <ul className="divide-y divide-medos-line/70">
            {notifications.map((item) => (
              <li key={item.id} className="flex items-start gap-3 px-5 py-4">
                <button
                  type="button"
                  onClick={() => void handleMarkRead(item)}
                  title={item.lu ? "Lue" : "Marquer comme lue"}
                  className={cn(
                    "mt-0.5 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors",
                    item.lu
                      ? "border-medos-teal bg-medos-teal text-white"
                      : "border-medos-line bg-white text-medos-slate hover:border-medos-teal hover:text-medos-teal"
                  )}
                >
                  {item.lu && <Check className="h-3.5 w-3.5" />}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                        typeStyle(item.type)
                      )}
                    >
                      {typeLabel(item.type)}
                    </span>
                    <h3
                      className={cn(
                        "text-sm font-bold text-medos-navy",
                        !item.lu && "text-medos-teal-dark"
                      )}
                    >
                      {item.titre}
                    </h3>
                    {!item.lu && (
                      <span className="h-2 w-2 rounded-full bg-medos-teal" aria-label="Non lue" />
                    )}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-medos-slate">
                    {item.message}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-medos-slate/80">
                    <span>{formatDate(item.dateEnvoi)}</span>
                    {mode === "admin" && (
                      <span className="inline-flex items-center gap-1">
                        <Send className="h-3 w-3" />
                        {item.destinataireNom ?? "Tout le cabinet"}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Supprimer la notification"
                  onClick={() => void handleDelete(item)}
                  disabled={deletingId === item.id}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-medos-slate transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                >
                  {deletingId === item.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <SlideOverPanel
        open={publishOpen}
        onClose={isPublishing ? () => {} : () => setPublishOpen(false)}
        title="Publier une notification"
        subtitle="Envoyée à tous les médecins et secrétaires du cabinet"
      >
        <form onSubmit={handlePublishSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="notification-titre"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Titre *
            </label>
            <Input
              id="notification-titre"
              type="text"
              maxLength={120}
              placeholder="Ex. : Réunion d'équipe vendredi"
              value={titre}
              onChange={(event) => setTitre(event.target.value)}
              required
            />
          </div>
          <div>
            <label
              htmlFor="notification-message"
              className="mb-1.5 block text-sm font-medium text-medos-navy"
            >
              Message *
            </label>
            <textarea
              id="notification-message"
              rows={5}
              maxLength={2000}
              placeholder="Ex. : Réunion d'équipe vendredi à 10h en salle de conférence."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
              className="w-full rounded-lg border border-medos-line bg-white px-4 py-2.5 text-sm text-medos-ink placeholder:text-medos-slate/60 transition-colors focus:border-medos-teal focus:outline-2 focus:outline-offset-1 focus:outline-medos-teal/40"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <Button type="submit" disabled={isPublishing}>
              {isPublishing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Megaphone className="h-4 w-4" />
              )}
              {isPublishing ? "Publication…" : "Publier"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPublishOpen(false)}
              disabled={isPublishing}
            >
              Annuler
            </Button>
          </div>
        </form>
      </SlideOverPanel>
    </div>
  );
}