import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "group flex flex-col items-center justify-center rounded-3xl border border-yt-spec-outline bg-yt-spec-surface-card px-6 py-16 text-center shadow-yt-elevated transition-all duration-500 hover:-translate-y-1 hover:border-yt-spec-10-percent-layer sm:px-10 sm:py-20",
        className
      )}
    >
      <div className="mb-6 flex size-20 items-center justify-center rounded-full bg-yt-spec-additive-background transition-all duration-500 group-hover:scale-110 group-hover:bg-yt-spec-button-chip-background-hover">
        <Icon className="size-10 text-yt-spec-text-disabled transition-colors duration-300 group-hover:text-yt-spec-text-primary" aria-hidden />
      </div>
      <h2 className="text-2xl font-semibold tracking-tight text-yt-spec-text-primary transition-colors duration-300">{title}</h2>
      <p className="mt-3 max-w-md text-base leading-relaxed text-yt-spec-text-secondary transition-colors duration-300">
        {description}
      </p>
    </div>
  );
}
