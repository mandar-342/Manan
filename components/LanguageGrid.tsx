"use client";

import Link from "next/link";
import { useState } from "react";
import { LANGUAGES, type LangCode } from "@/lib/languages";
import { say, unlockAudio } from "@/lib/client/voice";

// Search the languages, pick a pair, and open the reader with it.
export function LanguageGrid() {
  const [query, setQuery] = useState("");
  const [book, setBook] = useState<LangCode>("mr-IN");
  const [mine, setMine] = useState<LangCode>("hi-IN");
  const [heard, setHeard] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const shown = LANGUAGES.filter((l) => !q || l.name.toLowerCase().includes(q) || l.native.includes(query.trim()));

  function hear(code: LangCode, native: string) {
    unlockAudio();
    setHeard(code);
    say(native, code)
      .catch(() => {})
      .finally(() => setHeard(null));
  }

  return (
    <section className="px-6 py-20 md:px-12">
      <div className="flex flex-col gap-6 rounded-xl bg-[#1d1612] p-6 text-paper md:flex-row md:items-center md:justify-between md:p-8">
        <p className="display text-2xl md:text-3xl">
          Book in <span className="text-saffron">{LANGUAGES.find((l) => l.code === book)?.name}</span>, explained in{" "}
          <span className="text-saffron">{LANGUAGES.find((l) => l.code === mine)?.name}</span>
        </p>
        <Link href={`/read?from=${book}&to=${mine}`} className="w-fit rounded-full bg-paper px-5 py-3 text-ink hover:bg-saffron">
          Open the reader →
        </Link>
      </div>

      <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search languages"
          aria-label="Search languages"
          className="w-full max-w-sm rounded-full border border-ink/15 bg-transparent px-5 py-3 outline-none focus:border-maroon"
        />
        <p className="label text-ink/50">Tap a card to choose your language</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <span className="text-ink/50">Book language:</span>
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            onClick={() => setBook(l.code)}
            className={`rounded-full border px-3 py-1 ${l.code === book ? "border-maroon bg-maroon text-paper" : "border-ink/15 hover:border-maroon"}`}
          >
            {l.name}
          </button>
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-ink/10 bg-ink/10 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((l) => {
          const isBook = l.code === book;
          const isMine = l.code === mine;
          return (
            <div key={l.code} className={`relative flex flex-col gap-4 p-6 ${isBook ? "bg-maroon text-paper" : isMine ? "bg-saffron/25" : "bg-paper"}`}>
              <button
                onClick={() => !isBook && setMine(l.code)}
                className="flex flex-col items-start gap-2 text-left"
                aria-label={`Choose ${l.name}`}
              >
                <span className="font-deva text-4xl leading-tight">{l.native}</span>
                <span className="label opacity-60">{l.name}</span>
              </button>
              <div className="flex items-center justify-between">
                <span className="label opacity-60">{isBook ? "Book" : isMine ? "You" : ""}</span>
                <button onClick={() => hear(l.code, l.native)} className="label underline-offset-4 opacity-70 hover:underline">
                  {heard === l.code ? "Playing…" : "Hear"}
                </button>
              </div>
            </div>
          );
        })}
        {shown.length === 0 && <p className="col-span-full bg-paper p-6 text-ink/60">No language by that name yet.</p>}
      </div>
    </section>
  );
}
