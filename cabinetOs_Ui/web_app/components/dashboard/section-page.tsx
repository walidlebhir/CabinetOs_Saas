import { Clock3 } from "lucide-react";
import { DashboardPageContainer } from "@/components/dashboard/dashboard-shell";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";

type SectionPageProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function SectionPage({ eyebrow, title, description }: SectionPageProps) {
  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
      />

      <Card className="border-dashed shadow-none">
        <CardContent className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-medos-teal/15 bg-medos-frost text-medos-teal">
            <Clock3 className="h-5 w-5" aria-hidden />
          </span>
          <h2 className="mt-4 text-base font-semibold text-medos-navy">
            Module en préparation
          </h2>
          <p className="medos-text-balance mt-1.5 max-w-md text-sm leading-relaxed text-medos-slate">
            Cette section sera prochainement connectée à l’API du backend. Les
            données et les actions disponibles suivront les mêmes règles de
            sécurité que le reste de l’application.
          </p>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-medos-line bg-medos-mist/70 px-3 py-1.5 text-xs font-medium text-medos-slate">
            <span className="h-1.5 w-1.5 rounded-full bg-medos-cyan" aria-hidden />
            Développement en cours
          </span>
        </CardContent>
      </Card>
    </DashboardPageContainer>
  );
}
