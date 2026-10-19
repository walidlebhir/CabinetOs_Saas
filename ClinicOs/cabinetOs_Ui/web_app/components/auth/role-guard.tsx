"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, LogOut, ShieldX } from "lucide-react";
import { AppLoader } from "@/components/ui/app-loader";
import { Button } from "@/components/ui/button";
import {
  accessTokenStore,
  clearSession,
  decodeJwtPayload,
  type SessionUser,
} from "@/lib/auth-storage";

const ROLE_HOME: Record<string, string> = {
  SUPER_ADMIN: "/super-admin",
  ADMIN: "/admin-cabinet",
  MEDECIN: "/espace-medecin",
  SECRETAIRE: "/espace-secretaire",
  PATIENT: "/espace-patient",
};

function NotAuthorizedPage({ role }: { role: string }) {
  const router = useRouter();
  const home = ROLE_HOME[role] ?? "/";

  const handleLogout = () => {
    clearSession();
    router.replace("/login");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-medos-mist px-4">
      <div className="w-full max-w-md rounded-2xl border border-medos-line bg-white p-8 text-center shadow-sm">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50">
          <ShieldX className="h-7 w-7 text-rose-500" />
        </span>
        <h1 className="mt-5 text-xl font-bold text-medos-navy">Accès non autorisé</h1>
        <p className="mt-2 text-sm leading-relaxed text-medos-slate">
          Vous n&apos;avez pas la permission d&apos;accéder à cet espace. Votre
          compte ne correspond pas au rôle requis pour cette page.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          {home !== "/" && (
            <Button onClick={() => router.replace(home)}>
              <AlertTriangle className="h-4 w-4" />
              Aller à mon espace
            </Button>
          )}
          <Button variant="secondary" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Se déconnecter
          </Button>
        </div>
      </div>
    </div>
  );
}

export function RoleGuard({
  requiredRole,
  children,
}: {
  requiredRole: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);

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

  useEffect(() => {
    const id = window.setTimeout(() => setHydrated(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!accessToken) {
      router.replace("/login");
    }
  }, [hydrated, accessToken, router]);

  if (!hydrated || !accessToken) {
    return <AppLoader fullScreen />;
  }

  if (!user || user.role !== requiredRole) {
    return <NotAuthorizedPage role={user?.role ?? ""} />;
  }

  return <>{children}</>;
}