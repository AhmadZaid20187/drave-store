import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

// Layout for /signin, /signup, /forgot-password and /reset-password: split screen, no navbar or footer.
// Left (desktop only): dark photo panel with grain and a headline.
// Right: logo, back link and the form on the paper background.
export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Photo panel */}
      <aside className="relative hidden overflow-hidden bg-ink lg:block">
        <Image
          src="/assets/hero/hero-3.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        {/* .grain sets position: relative, so it goes on an inner layer
            inside the absolute one (it would override "absolute") */}
        <div className="absolute inset-0">
          <div className="grain flex h-full flex-col justify-end p-12 xl:p-16">
            <div className="relative z-10 max-w-md text-white">
              <p className="mb-4 text-[11px] uppercase tracking-[0.3em] text-white/60">
                DRAVE Studio
              </p>
              <p className="font-serif text-4xl leading-tight xl:text-5xl">
                Built different.
                <br />
                Worn proud.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Form side */}
      <main className="flex flex-col bg-paper px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="DRAVE home">
            <Image
              src="/assets/logo.png"
              alt=""
              width={759}
              height={371}
              sizes="120px"
              priority
              className="h-7 w-auto md:h-8"
            />
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Back to shop
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>

        <p className="text-center text-[10px] uppercase tracking-[0.22em] text-neutral-400">
          © 2026 DRAVE
        </p>
      </main>
    </div>
  );
}
