"use client";

import { UserRound } from "lucide-react";
import { resolvePhotoUrl } from "@/lib/utils";

type AvatarProps = {
  src?: string | null;
  alt: string;
  /** Initiales affichées quand aucune photo n'est disponible. */
  fallback?: string;
  className?: string;
};

/**
 * Avatar circulaire : affiche la photo de profil si elle existe, sinon les
 * initiales (ou une icône générique si aucune initiale n'est fournie).
 */
export function Avatar({ src, alt, fallback, className }: AvatarProps) {
  const base =
    className ??
    "flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-medos-frost text-xs font-bold text-medos-teal-dark";

  const resolved = resolvePhotoUrl(src);

  if (resolved) {
    return (
      <span className={base}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={resolved} alt={alt} className="h-full w-full object-cover" />
      </span>
    );
  }

  return (
    <span className={base} aria-label={alt}>
      {fallback ? fallback : <UserRound className="h-4 w-4 text-medos-teal" />}
    </span>
  );
}
