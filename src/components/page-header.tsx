import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  description?: string;
  className?: string;
};

export function PageHeader({ title, description, className }: PageHeaderProps) {
  return (
    <header className={cn("space-y-2", className)}>
      <h1 className="text-3xl font-extrabold tracking-tight text-yt-spec-text-primary sm:text-4xl lg:text-5xl">
        {title}
      </h1>
      {description ? (
        <p className="max-w-xl text-base leading-relaxed text-yt-spec-text-secondary sm:text-lg">
          {description}
        </p>
      ) : null}
    </header>
  );
}
