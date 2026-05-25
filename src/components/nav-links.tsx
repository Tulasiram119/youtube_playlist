"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Feed" },
  { href: "/subscriptions", label: "Subscriptions" },
  { href: "/saved", label: "Saved" },
  { href: "/courses", label: "Courses" },
] as const;

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav
      className="flex max-w-[min(100%,28rem)] items-center gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] sm:max-w-none [&::-webkit-scrollbar]:hidden"
      aria-label="Main"
    >
      {navItems.map(({ href, label }) => {
        const isActive =
          href === "/" ? pathname === "/" : pathname.startsWith(href);

        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "relative rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5",
              isActive
                ? "bg-yt-spec-text-primary text-yt-spec-base-background shadow-md"
                : "text-yt-spec-text-secondary hover:bg-yt-spec-button-chip-background-hover hover:text-yt-spec-text-primary"
            )}
            aria-current={isActive ? "page" : undefined}
          >
            {label}
            {isActive && (
              <span className="absolute inset-0 -z-10 animate-pulse rounded-full bg-yt-spec-text-primary opacity-20 blur-sm" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
