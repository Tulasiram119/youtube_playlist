import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  description?: string;
  className?: string;
};

export function PageHeader({ title, description, className }: PageHeaderProps) {
  return (
    <header className={cn("mb-12 space-y-3", className)}>
      <h1 className="bg-gradient-to-br from-yt-spec-text-primary to-yt-spec-text-secondary bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl lg:text-6xl">
        {title}
      </h1>
      {description ? (
        <p className="max-w-2xl text-lg leading-relaxed text-yt-spec-text-secondary sm:text-xl">
          {description}
        </p>
      ) : null}
    </header>
  );
}
