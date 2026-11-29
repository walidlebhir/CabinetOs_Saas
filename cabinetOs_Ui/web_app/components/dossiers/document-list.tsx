import {
  File,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  HardDriveDownload,
} from "lucide-react";
import type { DocumentMedical } from "@/modules/dossierMedical/schema/types";
import { resolvePhotoUrl } from "@/lib/utils";

const ACCEPTED_IMAGE = /^image\//;
const ACCEPTED_PDF = /pdf/;
const ACCEPTED_SHEET = /spreadsheet|excel|csv/;
const ACCEPTED_ARCHIVE = /zip|rar|7z|tar|gzip/;

function documentIcon(contentType: string | null, name: string) {
  const type = (contentType ?? name).toLowerCase();
  if (ACCEPTED_IMAGE.test(type)) return FileImage;
  if (ACCEPTED_PDF.test(type)) return FileText;
  if (ACCEPTED_SHEET.test(type)) return FileSpreadsheet;
  if (ACCEPTED_ARCHIVE.test(type)) return FileArchive;
  return File;
}

function formatSize(size: number | null): string {
  if (size === null || !Number.isFinite(size)) return "Taille inconnue";
  if (size < 1024) return `${size} o`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(0)} Ko`;
  return `${(size / (1024 * 1024)).toFixed(1)} Mo`;
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function DocumentList({
  documents,
  emptyLabel = "Aucun document importé pour le moment.",
}: {
  documents?: DocumentMedical[] | null;
  emptyLabel?: string;
}) {
  if (!documents || documents.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-medos-line bg-medos-mist/40 px-4 py-5 text-center text-sm text-medos-slate">
        {emptyLabel}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-medos-line/70 overflow-hidden rounded-lg border border-medos-line bg-white">
      {documents.map((document) => {
        const Icon = documentIcon(document.contentType, document.nom);
        const href = resolvePhotoUrl(document.url);
        return (
          <li key={document.id} className="flex items-center gap-3 px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-medos-frost text-medos-teal">
              <Icon className="h-[18px] w-[18px]" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-medos-navy" title={document.nom}>
                {document.nom}
              </p>
              <p className="mt-0.5 text-xs text-medos-slate">
                {formatSize(document.taille)} · {formatDate(document.createdAt)}
              </p>
            </div>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={`Ouvrir ${document.nom}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-medos-line text-medos-teal transition-colors hover:border-medos-teal/40 hover:bg-medos-frost"
              >
                <HardDriveDownload className="h-4 w-4" aria-hidden />
              </a>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
