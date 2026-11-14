import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/reveal";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  highlight?: string;
  description?: string;
  align?: "center" | "left";
  reveal?: boolean;
};

export function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
  align = "center",
  reveal = true,
}: SectionHeadingProps) {
  const content = (
    <>
      {eyebrow && (
        <span className="inline-flex items-center gap-2 rounded-full border border-medos-line bg-medos-panel/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-medos-teal-dark shadow-sm backdrop-blur dark:text-medos-teal">
          <span className="medos-live-dot h-1.5 w-1.5 rounded-full bg-medos-teal" />
          {eyebrow}
        </span>
      )}
      <h2 className="mt-4 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-medos-navy sm:text-4xl lg:text-[2.65rem]">
        {title}{" "}
        {highlight && (
          <span className="bg-gradient-to-r from-medos-teal via-medos-cyan to-medos-indigo bg-clip-text text-transparent">
            {highlight}
          </span>
        )}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed text-medos-slate sm:text-lg",
            align === "center" && "mx-auto"
          )}
        >
          {description}
        </p>
      )}
    </>
  );

  const className = cn(
    "max-w-3xl",
    align === "center" ? "mx-auto text-center" : "text-left"
  );

  if (!reveal) {
    return <div className={className}>{content}</div>;
  }

  return <Reveal className={className}>{content}</Reveal>;
}
