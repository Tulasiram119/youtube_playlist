import { BrandLogo } from "./brand-logo";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-yt-spec-outline bg-yt-spec-base-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-yt-spec-base-background/60 transition-all duration-300">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-10">
          <BrandLogo />
          <NavLinks />
        </div>
        <div className="flex shrink-0 items-center">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
