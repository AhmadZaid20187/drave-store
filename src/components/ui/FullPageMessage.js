import Image from "next/image";
import Link from "next/link";

// FullPageMessage: dark, full-screen DRAVE panel (grain, logo, big serif
// headline) for the site-wide 404 and error pages, which render without the
// store navbar and footer. `actions` are buttons/links shown under the text.

export default function FullPageMessage({ code, title, text, actions }) {
  return (
    <main className="min-h-svh bg-ink text-white">
      <div className="grain flex min-h-svh flex-col px-6 py-8 sm:px-10">
        <Link href="/" aria-label="DRAVE home" className="relative z-10 w-fit">
          <Image src="/assets/logo-white.png" alt="" width={759} height={371} sizes="120px" className="h-7 w-auto md:h-8" />
        </Link>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center py-16 text-center">
          <p className="mb-6 text-[11px] uppercase tracking-[0.3em] text-white/50">{code}</p>
          <h1 className="mb-5 max-w-2xl font-serif text-5xl font-medium leading-[0.95] tracking-tight md:text-7xl">
            {title}
          </h1>
          <p className="mb-10 max-w-md text-sm leading-relaxed text-white/60 md:text-base">{text}</p>
          <div className="flex flex-col gap-3 sm:flex-row">{actions}</div>
        </div>

        <p className="relative z-10 text-center text-[10px] uppercase tracking-[0.22em] text-white/30">© 2026 DRAVE</p>
      </div>
    </main>
  );
}

// Shared button looks for the actions
export const primaryAction =
  "inline-flex h-12 items-center justify-center gap-3 bg-white px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-ink transition-colors duration-300 hover:bg-bone";
export const secondaryAction =
  "inline-flex h-12 items-center justify-center border border-white/30 px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:border-white";
