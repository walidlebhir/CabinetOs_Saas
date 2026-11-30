import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { PublicHeader, PublicFooter } from "@/components/public/public-shell";
import { Toaster } from "@/components/ui/sonner";
import { GlobalLoader } from "@/components/ui/global-loader";
import { PageTransitionLoader } from "@/components/ui/page-transition-loader";
import { ThemeProvider } from "@/components/theme/theme-provider";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "MedOS — Medical Operating System",
    template: "%s | MedOS",
  },
  description:
    "MedOS, la plateforme tout-en-un pour la gestion des cabinets médicaux : rendez-vous, dossiers patients, facturation et pilotage.",
};

export default function SiteRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <PublicHeader />
          <main className="flex-1">{children}</main>
          <PublicFooter />
          <PageTransitionLoader />
          <GlobalLoader />
          <Toaster position="top-center" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
