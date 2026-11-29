import type { Metadata } from "next";
import { NotificationsManager } from "@/components/notifications/notifications-manager";

export const metadata: Metadata = {
  title: "Notifications",
};

export default function AdminNotificationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-medos-teal">
          Pilotage
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-medos-navy sm:text-3xl">
          Notifications
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-medos-slate">
          Consultez toutes les notifications du cabinet et publiez des messages
          à destination de votre équipe.
        </p>
      </div>

      <NotificationsManager mode="admin" />
    </div>
  );
}