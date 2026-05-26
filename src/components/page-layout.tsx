import { cn } from "@/lib/utils";

type PageLayoutProps = {
  children: React.ReactNode;
  className?: string;
};

export function PageLayout({ children, className }: PageLayoutProps) {
  return (
    <main
      className={cn(
        "relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-10 sm:px-6 sm:py-14 animate-[fade-in-up_0.5s_cubic-bezier(0.16,1,0.3,1)_both]",
        className
      )}
    >
      {/* Subtle dot-grid texture behind content */}
      <div
        className="pointer-events-none absolute inset-0 bg-dot-grid opacity-60"
        aria-hidden
      />
      <div className="relative z-10">{children}</div>
    </main>
  );
}
