"use client";

import { Loader2 } from "lucide-react";
import { useLoadingStore } from "@/lib/loading-store";
import { cn } from "@/lib/utils";

export function GlobalLoader() {
  const isLoading = useLoadingStore((state) => state.activeRequests > 0);

  return (
    <>
      <div
        aria-hidden
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-[100] h-1 bg-medos-teal transition-opacity duration-200",
          isLoading ? "opacity-100 delay-150" : "opacity-0 delay-0"
        )}
      />
      <div
        aria-hidden
        className={cn(
          "pointer-events-none fixed right-4 top-4 z-[100] flex items-center gap-2 rounded-full border border-medos-line bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur transition-opacity duration-200",
          isLoading ? "opacity-100 delay-150" : "opacity-0 delay-0"
        )}
      >
        <Loader2
          className={cn(
            "h-4 w-4 text-medos-teal",
            isLoading && "animate-spin"
          )}
        />
        <span className="text-xs font-medium text-medos-navy">
          Chargement…
        </span>
      </div>
    </>
  );
}