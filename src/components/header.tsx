import { BrandLogo } from "./brand-logo";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-yt-spec-outline bg-yt-spec-base-background/80 backdrop-blur-xl transition-all duration-300">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-6">
          <BrandLogo />
          {/* NavLinks hidden on mobile — navigation moves to bottom tab bar */}
          <div className="hidden sm:flex">
            <NavLinks />
          </div>
        </div>
        <div className="flex shrink-0 items-center">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
