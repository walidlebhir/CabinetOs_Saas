"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, BellRing, Check, Loader2, Megaphone } from "lucide-react";
import { useSelectedCabinet } from "@/components/admin/use-selected-cabinet";
import {
  getMesNotifications,
  getNotificationsDuCabinet,
  marquerNotificationLue,
} from "@/modules/notification/service/notification.api";
import type { NotificationItem } from "@/modules/notification/schema/types";
import { cn } from "@/lib/utils";

const TYPE_LABELS: Record<string, string> = {
  RDV_CREE: "Nouveau RDV",
  RDV_CONFIRMATION: "Rendez-vous",
  RDV_REPORTE: "Report",
  RAPPEL: "Rappel",
  ANNULATION: "Annulation",
  COMPTE_CREE: "Compte",
  ACTIVITE_MEDECIN: "Activité médecin",
  PUBLICATION: "Cabinet",
};

async function fetchNotifications(
  isAdmin: boolean,
  cabinetId: string | null
): Promise<NotificationItem[]> {
  if (isAdmin && cabinetId) return getNotificationsDuCabinet(cabinetId);
  return getMesNotifications();
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function NotificationBell({
  role,
  teamHref,
}: {
  role?: string | null;
  teamHref: string;
}) {
  const cabinet = useSelectedCabinet();
  const cabinetId = role === "ADMIN" ? (cabinet?.id ?? null) : null;

  const isAdmin = role === "ADMIN";
  const isTeam = role === "MEDECIN" || role === "SECRETAIRE";

  const [items, setItems] = useState<NotificationItem[]>([]);
  const [open, setOpen] = useState(false);
  const [readingId, setReadingId] = useState<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAdmin && !isTeam) return;
    let cancelled = false;
    void fetchNotifications(isAdmin, cabinetId)
      .then((data) => {
        if (!cancelled) setItems(data);
      })
      .catch(() => {});
    const id = window.setInterval(() => {
      void fetchNotifications(isAdmin, cabinetId)
        .then((data) => {
          if (!cancelled) setItems(data);
        })
        .catch(() => {});
    }, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [isAdmin, isTeam, cabinetId]);

  useEffect(() => {
    if (!open) return undefined;
    const onClickOutside = (event: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  if (!isAdmin && !isTeam) {
    return null;
  }

  const nonLues = items.filter((n) => !n.lu).length;

  const handleMarkRead = async (item: NotificationItem) => {
    if (item.lu) return;
    setReadingId(item.id);
    try {
      await marquerNotificationLue(item.id);
      setItems((list) =>
        list.map((n) =>
          n.id === item.id ? { ...n, lu: true, dateLecture: new Date().toISOString() } : n
        )
      );
    } catch {
      // Ignoré : erreur silencieuse dans la navbar.
    } finally {
      setReadingId(null);
    }
  };

  if (isAdmin) {
    return (
      <Link
        href="/admin-cabinet/notifications"
        aria-label="Notifications du cabinet"
        className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-medos-line bg-white text-medos-navy transition-colors hover:border-medos-teal/40 hover:bg-medos-frost"
      >
        <Bell className="h-5 w-5" />
        {nonLues > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {nonLues > 9 ? "9+" : nonLues}
          </span>
        )}
      </Link>
    );
  }

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          void fetchNotifications(isAdmin, cabinetId)
            .then(setItems)
            .catch(() => {});
        }}
        className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-medos-line bg-white text-medos-navy transition-colors hover:border-medos-teal/40 hover:bg-medos-frost"
      >
        <Bell className="h-5 w-5" />
        {nonLues > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {nonLues > 9 ? "9+" : nonLues}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-xl border border-medos-line bg-white shadow-lg shadow-medos-navy/10 sm:w-96">
          <header className="flex items-center justify-between gap-3 border-b border-medos-line px-4 py-3">
            <div className="flex items-center gap-2">
              <BellRing className="h-4 w-4 text-medos-teal" />
              <h3 className="text-sm font-bold text-medos-navy">Notifications</h3>
            </div>
            <span className="rounded-full bg-medos-frost px-2 py-0.5 text-[11px] font-semibold text-medos-teal-dark">
              {nonLues} non lue{nonLues > 1 ? "s" : ""}
            </span>
          </header>

          {items.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-medium text-medos-navy">Aucune notification</p>
              <p className="mt-1 text-xs text-medos-slate">
                Vous serez prévenu dès qu&apos;une notification arrivera.
              </p>
            </div>
          ) : (
            <ul className="max-h-80 divide-y divide-medos-line/70 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => void handleMarkRead(item)}
                    className="flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-medos-frost"
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                        item.lu
                          ? "border-medos-teal bg-medos-teal text-white"
                          : "border-medos-line bg-white text-transparent"
                      )}
                    >
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="rounded-full bg-medos-frost px-2 py-0.5 text-[10px] font-semibold text-medos-teal-dark">
                          {TYPE_LABELS[item.type] ?? item.type}
                        </span>
                        {!item.lu && (
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-medos-teal"
                            aria-label="Non lue"
                          />
                        )}
                      </span>
                      <span
                        className={cn(
                          "mt-1 block text-sm font-semibold text-medos-navy",
                          item.lu && "font-medium text-medos-slate"
                        )}
                      >
                        {item.titre}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-medos-slate">
                        {item.message}
                      </span>
                      <span className="mt-1 block text-[10px] text-medos-slate/70">
                        {formatDate(item.dateEnvoi)}
                      </span>
                    </span>
                    {readingId === item.id && (
                      <Loader2 className="mt-1 h-3.5 w-3.5 shrink-0 animate-spin text-medos-teal" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <footer className="border-t border-medos-line p-2">
            <Link
              href={teamHref}
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-medos-teal-dark transition-colors hover:bg-medos-frost"
            >
              <Megaphone className="h-4 w-4" />
              Voir toutes les notifications
            </Link>
          </footer>
        </div>
      )}
    </div>
  );
}