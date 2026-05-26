import Link from "next/link";
import Image from "next/image";

export function BrandLogo() {
  return (
    <Link
      href="/"
      className="group flex items-center gap-2.5 rounded-lg outline-none transition-all focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action focus-visible:ring-offset-2 focus-visible:ring-offset-yt-spec-base-background"
    >
      {/* Favicon image with glow on hover */}
      <span className="relative flex size-8 shrink-0 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-yt-spec-brand-icon-active opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-30" />
        <Image
          src="/favicon-32x32.png"
          alt="YouTube Playlist logo"
          width={32}
          height={32}
          className="relative z-10 rounded-md transition-transform duration-300 group-hover:scale-110"
          priority
        />
      </span>

      {/* Wordmark */}
      <span className="flex flex-col leading-none">
        <span className="text-[10px] font-bold uppercase tracking-widest text-yt-spec-text-disabled">
          YouTube
        </span>
        <span className="text-[17px] font-bold tracking-tight text-yt-spec-text-primary">
          Playlist
        </span>
      </span>
    </Link>
  );
}
