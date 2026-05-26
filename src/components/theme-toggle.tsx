"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="group relative inline-flex size-9 items-center justify-center rounded-full text-yt-spec-text-secondary transition-all duration-200 hover:bg-yt-spec-button-chip-background-hover hover:text-yt-spec-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action focus-visible:ring-offset-2 focus-visible:ring-offset-yt-spec-base-background"
      aria-label="Toggle theme"
    >
      <Sun className="block size-[18px] rotate-0 scale-100 transition-all duration-300 dark:hidden dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute hidden size-[18px] rotate-90 scale-0 transition-all duration-300 dark:block dark:rotate-0 dark:scale-100" />
    </button>
  );
}
