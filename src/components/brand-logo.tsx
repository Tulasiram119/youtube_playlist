import Link from "next/link";

export function BrandLogo() {
  return (
    <Link
      href="/"
      className="group flex items-center gap-3 rounded-lg outline-none transition-all focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action focus-visible:ring-offset-2 focus-visible:ring-offset-yt-spec-base-background"
    >
      <span className="relative z-10 flex h-9 w-12 items-center justify-center rounded-xl bg-yt-spec-brand-icon-active shadow-yt-elevated transition-transform duration-300 group-hover:scale-110">
        <span className="absolute inset-0 -z-10 rounded-xl bg-yt-spec-brand-icon-active opacity-20 blur-md transition-opacity duration-300 group-hover:opacity-50" />
        <svg
          viewBox="0 0 24 24"
          className="ml-0.5 size-5 fill-yt-spec-static-white transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
          aria-hidden
        >
          <path d="M8 5.14v13.72L19 12 8 5.14z" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="bg-gradient-to-r from-yt-spec-text-secondary to-yt-spec-text-disabled bg-clip-text text-[11px] font-bold uppercase tracking-widest text-transparent">
          YouTube
        </span>
        <span className="text-xl font-bold tracking-tight text-yt-spec-text-primary">
          Playlist
        </span>
      </span>
    </Link>
  );
}
