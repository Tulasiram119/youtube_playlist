"use client";

import { Geist, Geist_Mono } from "next/font/google";
import { AlertTriangle } from "lucide-react";
import { useEffect } from "react";
import "./globals.css";
import { cn } from "@/lib/utils";
import {
  StatusPage,
  statusPageActionPrimaryClassName,
  statusPageActionSecondaryClassName,
} from "@/components/status-page";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

type GlobalErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalErrorPage({ error, reset }: GlobalErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html
      lang="en"
      className={cn("h-full font-sans", geistSans.variable, geistMono.variable)}
    >
      <body className="flex min-h-full flex-col bg-yt-spec-base-background text-yt-spec-text-primary">
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-10">
          <StatusPage
            code="Error"
            title="Something went wrong"
            description="A critical error occurred and the app could not load. Try refreshing the page."
            icon={AlertTriangle}
            actions={
              <>
                <button
                  type="button"
                  onClick={reset}
                  className={statusPageActionPrimaryClassName}
                >
                  Try again
                </button>
                <Link
                  href="/courses"
                  className={statusPageActionSecondaryClassName}
                >
                  Go to Courses
                </Link>
              </>
            }
          />
        </main>
      </body>
    </html>
  );
}
