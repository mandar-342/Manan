import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { LanguageGrid } from "@/components/LanguageGrid";
import { Nav } from "@/components/Nav";
import { PageHead } from "@/components/PageHead";
import { LANGUAGES } from "@/lib/languages";

export const metadata: Metadata = { title: "Languages — Manan" };

export default function Languages() {
  const n = LANGUAGES.length;
  return (
    <main className="min-h-screen">
      <Nav />
      <PageHead
        crumb="Languages"
        dim={`${n} languages.`}
        title={`${n * (n - 1)} ways to read.`}
        intro="Pick the language of the book and the language you think in. Every pair works: the page is read, spoken, explained and asked about in both."
      />
      <section className="grid gap-6 px-6 md:grid-cols-3 md:px-12">
        {[
          ["Read the page", "Sarvam Vision reads printed pages in all of them, line by line."],
          ["Hear it", "Bulbul speaks every one of them in a natural voice, at the speed you choose."],
          ["Ask and answer", "Saaras understands questions and recall answers spoken in any of them."],
        ].map(([t, b]) => (
          <div key={t} className="border-t border-ink/15 pt-5">
            <h2 className="label text-maroon">{t}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink/70">{b}</p>
          </div>
        ))}
      </section>
      <LanguageGrid />
      <Footer />
    </main>
  );
}
