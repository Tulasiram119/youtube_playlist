"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Rss, Users, Bookmark, GraduationCap } from "lucide-react";

const navItems = [
  { href: "/", label: "Feed", icon: Rss },
  { href: "/subscriptions", label: "Subscriptions", icon: Users },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/courses", label: "Courses", icon: GraduationCap },
] as const;

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav
      className="flex items-center gap-1 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Main"
    >
      {navItems.map(({ href, label, icon: Icon }) => {
        const isActive =
          href === "/" ? pathname === "/" : pathname.startsWith(href);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "relative flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200",
              isActive
                ? "bg-yt-spec-text-primary text-yt-spec-base-background"
                : "text-yt-spec-text-secondary hover:bg-yt-spec-button-chip-background-hover hover:text-yt-spec-text-primary"
            )}
          >
            <Icon
              className={cn(
                "size-3.5 shrink-0 transition-transform duration-200",
                isActive ? "scale-110" : "group-hover:scale-105"
              )}
              aria-hidden
            />
            <span className="hidden sm:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
