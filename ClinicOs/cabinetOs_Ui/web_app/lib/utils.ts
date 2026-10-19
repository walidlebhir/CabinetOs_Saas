import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Normalise une URL de photo de profil vers un chemin relatif `/uploads/...`.
 * Les anciennes URLs absolues (ex. http://localhost:8081/uploads/...) sont
 * réécrites pour passer par le proxy Next, quel que soit le port du backend.
 */
export function resolvePhotoUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  const uploadsIndex = trimmed.indexOf("/uploads/");
  if (uploadsIndex >= 0) {
    return trimmed.slice(uploadsIndex);
  }
  return trimmed;
}

