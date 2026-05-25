import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type StatusPageProps = {
  code: string;
  title: string;
  description: string;
  icon: LucideIcon;
  actions?: React.ReactNode;
  className?: string;
};

export const statusPageActionPrimaryClassName =
  "inline-flex h-10 items-center justify-center rounded-full bg-yt-spec-call-to-action px-5 text-sm font-medium text-yt-spec-static-white transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action focus-visible:ring-offset-2 focus-visible:ring-offset-yt-spec-base-background";

export const statusPageActionSecondaryClassName =
  "inline-flex h-10 items-center justify-center rounded-full border border-yt-spec-outline px-5 text-sm font-medium text-yt-spec-text-primary transition-colors hover:bg-yt-spec-button-chip-background-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action focus-visible:ring-offset-2 focus-visible:ring-offset-yt-spec-base-background";

export function StatusPage({
  code,
  title,
  description,
  icon: Icon,
  actions,
  className,
}: StatusPageProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-yt-spec-outline bg-yt-spec-surface-card px-6 py-16 text-center shadow-yt-elevated sm:px-10 sm:py-20",
        className
      )}
    >
      <p className="mb-4 text-sm font-medium tracking-widest text-yt-spec-text-disabled uppercase">
        {code}
      </p>
      <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-yt-spec-additive-background">
        <Icon className="size-7 text-yt-spec-text-disabled" aria-hidden />
      </div>
      <h1 className="text-lg font-medium text-yt-spec-text-primary sm:text-xl">
        {title}
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-yt-spec-text-secondary">
        {description}
      </p>
      {actions ? (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
