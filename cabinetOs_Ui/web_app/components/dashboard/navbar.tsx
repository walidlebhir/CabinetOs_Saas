"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  Search,
  LogOut,
  ChevronDown,
  Settings,
  UserRound,
  CreditCard,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { CabinetSwitcher } from "@/components/admin/cabinet-switcher";
import { useSelectedCabinet } from "@/components/admin/use-selected-cabinet";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { getCabinetStaffUsers } from "@/modules/admin/service/super-admin.api";
import {
  getMyProfile as getMedecinProfile,
} from "@/modules/admin/service/medecin.api";
import {
  getMyProfile as getSecretaireProfile,
} from "@/modules/admin/service/secretaire.api";
import {
  clearSession,
  decodeJwtPayload,
  accessTokenStore,
  type SessionUser,
} from "@/lib/auth-storage";

type DashboardNavbarProps = {
  onOpenMobile: () => void;
  displayName?: string;
  settingsHref?: string;
  profileHref?: string;
  paymentHref?: string;
};

export function DashboardNavbar({
  onOpenMobile,
  displayName = "Admin cabinet",
  settingsHref = "/admin-cabinet/parametres",
  profileHref = "/admin-cabinet/profil",
  paymentHref,
}: DashboardNavbarProps) {
  const router = useRouter();
  const accessToken = useSyncExternalStore(
    accessTokenStore.subscribe,
    accessTokenStore.getSnapshot,
    accessTokenStore.getServerSnapshot
  );
  const user = useMemo<SessionUser | null>(() => {
    if (!accessToken) return null;
    const payload = decodeJwtPayload(accessToken);
    if (!payload?.sub || !payload.role) return null;
    return { email: payload.sub, role: payload.role };
  }, [accessToken]);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const cabinet = useSelectedCabinet();
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const role = user?.role;
    const email = user?.email;
    if (!role || !email) return;

    const loadPhoto = async () => {
      try {
        if (role === "MEDECIN") {
          const profile = await getMedecinProfile();
          if (!cancelled) setPhotoUrl(profile.photoUrl ?? null);
        } else if (role === "SECRETAIRE") {
          const profile = (await getSecretaireProfile()) as {
            photoUrl?: string | null;
          };
          if (!cancelled) setPhotoUrl(profile.photoUrl ?? null);
        } else if (role === "ADMIN" && cabinet?.id) {
          const staff = await getCabinetStaffUsers(cabinet.id);
          const current = staff.find(
            (member) => member.email?.toLowerCase() === email.toLowerCase()
          );
          if (!cancelled) setPhotoUrl(current?.photoUrl ?? null);
        }
      } catch {
        if (!cancelled) setPhotoUrl(null);
      }
    };

    void loadPhoto();
    return () => {
      cancelled = true;
    };
  }, [user?.role, user?.email, cabinet?.id]);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleLogout = () => {
    clearSession();
    setMenuOpen(false);
    toast.success("Vous avez été déconnecté.");
    router.push("/login");
  };

  return (
    <header className="medical-dashboard-navbar sticky top-0 z-30 flex h-20 items-center gap-3 border-b border-medos-line bg-card/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <button
        type="button"
        aria-label="Ouvrir le menu"
        onClick={onOpenMobile}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-medos-line text-medos-navy transition-colors hover:bg-medos-frost focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-medos-teal lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="relative hidden w-full max-w-sm md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-medos-slate/70" />
        <Input
          type="search"
          placeholder="Rechercher un patient, un rendez-vous…"
          className="pl-9"
          aria-label="Recherche"
        />
      </div>

      {user?.role === "ADMIN" && <CabinetSwitcher email={user.email} />}

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <NotificationBell
          role={user?.role}
          teamHref={
            user?.role === "SECRETAIRE"
              ? "/espace-secretaire/notifications"
              : "/espace-medecin/notifications"
          }
        />

        <div className="h-8 w-px bg-medos-line" />

        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-medos-frost focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-medos-teal"
          >
            <Avatar
              src={photoUrl}
              alt={`Photo de profil de ${displayName}`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-medos-frost ring-1 ring-medos-line"
            />
            <span className="hidden text-left leading-tight lg:block">
              <span className="block text-sm font-semibold text-medos-navy">
                {displayName}
              </span>
              <span className="block max-w-[160px] truncate text-[11px] text-medos-slate">
                {user?.email ?? "Non connecté"}
              </span>
            </span>
            <ChevronDown className="hidden h-4 w-4 text-medos-slate lg:block" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-medos-line bg-white shadow-lg shadow-medos-navy/10"
            >
              <div className="flex items-center gap-3 border-b border-medos-line px-4 py-3">
                <Avatar
                  src={photoUrl}
                  alt={`Photo de profil de ${displayName}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-medos-frost ring-1 ring-medos-line"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-medos-navy">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-medos-slate">
                    {user?.email ?? "—"}
                  </p>
                </div>
              </div>
              <Link
                href={settingsHref}
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-medos-ink transition-colors hover:bg-medos-frost hover:text-medos-teal-dark"
              >
                <Settings className="h-4 w-4" />
                Paramètres du compte
              </Link>
              <Link
                href={profileHref}
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-medos-ink transition-colors hover:bg-medos-frost hover:text-medos-teal-dark"
              >
                <UserRound className="h-4 w-4" />
                Mon profil
              </Link>
              {paymentHref && (
                <Link
                  href={paymentHref}
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-medos-ink transition-colors hover:bg-medos-frost hover:text-medos-teal-dark"
                >
                  <CreditCard className="h-4 w-4" />
                  Paiement de l&apos;application
                </Link>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 border-t border-medos-line px-4 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Se déconnecter
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
