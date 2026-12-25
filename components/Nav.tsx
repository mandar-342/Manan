import Link from "next/link";

export function Mark({ className = "" }: { className?: string }) {
  // An open page with a flame above it: reading, then reflecting.
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="currentColor">
      <path d="M16 3c2.6 3 3.4 5.2 2.4 7a2.7 2.7 0 0 1-4.8 0c-1-1.8-.2-4 2.4-7z" />
      <path d="M3 13.5c4.6-.6 9 .5 12 3.2v12c-3-2.4-7.4-3.4-12-2.8V13.5zm26 0v12.4c-4.6-.6-9 .4-12 2.8v-12c3-2.7 7.4-3.8 12-3.2z" />
    </svg>
  );
}

const LINKS = [
  ["/read", "Read"],
  ["/recall", "Recall"],
  ["/use-cases", "Use cases"],
  ["/languages", "Languages"],
  ["/help", "Help"],
] as const;

// overlay: float over the page (landing hero) instead of taking up space.
export function Nav({ overlay = false }: { overlay?: boolean }) {
  return (
    <header
      className={`${overlay ? "fixed inset-x-0 top-0 text-paper mix-blend-difference" : "relative text-ink"} z-40 flex items-center justify-between px-6 py-5 md:px-12`}
    >
      <Link href="/" className="flex items-center gap-2.5">
        <Mark className={`h-6 w-6 -translate-y-px ${overlay ? "" : "text-maroon"}`} />
        <span className="display text-[22px] tracking-tight">Manan</span>
      </Link>
      <nav className="label flex items-center gap-6 opacity-80 md:gap-8">
        {LINKS.map(([href, name], i) => (
          <Link key={href} href={href} className={`hover:opacity-60 ${i > 1 ? "hidden lg:inline" : ""}`}>
            {name}
          </Link>
        ))}
        <details className="relative lg:hidden">
          <summary className="cursor-pointer list-none hover:opacity-60">More</summary>
          <div className="absolute right-0 top-7 flex w-40 flex-col gap-3 rounded-lg bg-ink p-4 text-paper shadow-xl">
            {LINKS.slice(2).map(([href, name]) => (
              <Link key={href} href={href} className="hover:text-saffron">
                {name}
              </Link>
            ))}
          </div>
        </details>
      </nav>
    </header>
  );
}
