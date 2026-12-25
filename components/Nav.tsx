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

export function Nav({ right }: { right?: React.ReactNode }) {
  return (
    <header className="relative z-20 flex items-center justify-between px-5 py-4 md:px-10">
      <Link href="/" className="flex items-center gap-2 text-maroon">
        <Mark className="h-7 w-7" />
        <span className="text-lg font-semibold tracking-tight text-ink">Manan</span>
      </Link>
      <nav className="flex items-center gap-5 text-sm text-ink/80">
        {right}
        <Link href="/recall" className="hover:text-maroon">
          Recall
        </Link>
        <Link href="/read" className="rounded-full bg-ink px-4 py-2 text-paper hover:bg-maroon">
          Read a page
        </Link>
      </nav>
    </header>
  );
}
