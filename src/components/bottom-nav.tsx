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

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className="sm:hidden fixed bottom-0 inset-x-0 z-50 flex items-stretch border-t border-yt-spec-outline bg-yt-spec-base-background/95 backdrop-blur-xl safe-area-pb"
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
              "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium transition-colors duration-150",
              isActive
                ? "text-yt-spec-call-to-action"
                : "text-yt-spec-text-disabled hover:text-yt-spec-text-primary"
            )}
          >
            <Icon
              className={cn(
                "size-5 shrink-0 transition-transform duration-150",
                isActive && "scale-110"
              )}
              aria-hidden
            />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
