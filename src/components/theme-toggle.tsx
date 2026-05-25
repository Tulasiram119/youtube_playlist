"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="inline-flex size-10 items-center justify-center rounded-full text-yt-spec-icon-active-other transition-colors hover:bg-yt-spec-button-chip-background-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action focus-visible:ring-offset-2 focus-visible:ring-offset-yt-spec-base-background"
      aria-label="Toggle theme"
    >
      {/* Sun shows in light mode, hidden in dark mode */}
      <Sun className="block dark:hidden h-6 w-6" />
      {/* Moon shows in dark mode, hidden in light mode */}
      <Moon className="hidden dark:block h-6 w-6" />
    </button>
  );
}
