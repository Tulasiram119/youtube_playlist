import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-yt-spec-outline bg-yt-spec-surface-card/50 px-8 py-20 text-center",
        className
      )}
    >
      {/* Icon ring */}
      <div className="mb-5 flex size-16 items-center justify-center rounded-2xl border border-yt-spec-outline bg-yt-spec-base-background shadow-yt-elevated">
        <Icon className="size-8 text-yt-spec-text-disabled" aria-hidden />
      </div>

      <h2 className="text-lg font-semibold text-yt-spec-text-primary">{title}</h2>
      <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-yt-spec-text-secondary">
        {description}
      </p>

      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
