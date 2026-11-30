"use client";

import { useEffect, useState } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

type ThemeValue = "light" | "system" | "dark";

const OPTIONS: {
  value: ThemeValue;
  label: string;
  description: string;
  icon: React.ElementType;
}[] = [
  {
    value: "light",
    label: "Clair",
    description: "Thème lumineux, idéal en journée.",
    icon: Sun,
  },
  {
    value: "system",
    label: "Système",
    description: "Suit automatiquement les préférences de votre appareil.",
    icon: Monitor,
  },
  {
    value: "dark",
    label: "Sombre",
    description: "Fond noir profond, reposant pour les yeux.",
    icon: Moon,
  },
];

function LightPreview() {
  return (
    <div className="grid h-20 grid-cols-[48px_1fr] gap-1.5 rounded-lg p-2.5">
      <div className="h-full rounded-md bg-[#173453]" />
      <div className="space-y-1.5">
        <div className="h-3 w-3/4 rounded-full bg-[#dce6f2]" />
        <div className="h-8 rounded-md bg-white shadow-sm" />
        <div className="h-3 w-1/2 rounded-full bg-[#dce6f2]" />
      </div>
    </div>
  );
}

function DarkPreview() {
  return (
    <div className="grid h-20 grid-cols-[48px_1fr] gap-1.5 rounded-lg bg-[#081714] p-2.5">
      <div className="h-full rounded-md bg-[#062b65]" />
      <div className="space-y-1.5">
        <div className="h-3 w-3/4 rounded-full bg-[#1D3A33]" />
        <div className="h-8 rounded-md bg-[#0F2420] shadow-sm ring-1 ring-[#1D3A33]" />
        <div className="h-3 w-1/2 rounded-full bg-[#1D3A33]" />
      </div>
    </div>
  );
}

function SystemPreview() {
  return (
    <div className="grid h-20 grid-cols-2 rounded-lg overflow-hidden">
      <LightPreview />
      <DarkPreview />
    </div>
  );
}

function PreviewFor({ value }: { value: ThemeValue }) {
  if (value === "light") return <LightPreview />;
  if (value === "dark") return <DarkPreview />;
  return <SystemPreview />;
}

export function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  const active = (mounted ? theme : "system") as ThemeValue;

  return (
    <section className="rounded-2xl border border-medos-line bg-medos-panel shadow-sm">
      <header className="border-b border-medos-line px-6 py-5">
        <h2 className="text-lg font-bold text-medos-navy">Apparence</h2>
        <p className="mt-1 text-sm text-medos-slate">
          Personnalisez le thème de l&apos;application. Il s&apos;applique à tout
          votre compte.
        </p>
      </header>

      <div className="grid gap-4 p-6 sm:grid-cols-3">
        {OPTIONS.map(({ value, label, description, icon: Icon }) => {
          const isActive = active === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setTheme(value)}
              aria-pressed={isActive}
              className={cn(
                "group flex flex-col rounded-2xl border p-3 text-left transition-all duration-200",
                isActive
                  ? "border-medos-teal bg-medos-frost shadow-sm"
                  : "border-medos-line hover:border-medos-teal/40 hover:bg-medos-frost/50"
              )}
            >
              <div className="overflow-hidden rounded-lg border border-medos-line">
                {mounted ? (
                  <PreviewFor value={value} />
                ) : (
                  <div className="h-20 animate-pulse rounded-lg bg-medos-frost" />
                )}
              </div>

              <div className="mt-3 flex items-center gap-2">
                <Icon
                  className={cn(
                    "h-4 w-4",
                    isActive ? "text-medos-teal" : "text-medos-slate"
                  )}
                />
                <span className="text-sm font-bold text-medos-navy">{label}</span>
                {isActive && (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-medos-teal text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-medos-slate">
                {description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}