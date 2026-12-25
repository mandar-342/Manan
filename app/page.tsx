import Link from "next/link";
import { Hero3D } from "@/components/Hero3D";
import { Nav } from "@/components/Nav";
import { PageDemo } from "@/components/PageDemo";
import { Wordmark } from "@/components/Wordmark";

const PITCH = [
  {
    title: "The problem",
    body: "Millions of Indians own books in a language they speak but read slowly. One hard word, no one to ask, and the book goes back on the shelf. What does get read is mostly forgotten within weeks.",
  },
  {
    title: "What Manan does",
    body: "Snap a page. Manan reads it aloud line by line, explains hard words in the language you think in, answers questions you ask out loud, and asks about the ideas again before you forget them.",
  },
  {
    title: "Who it is for",
    body: "Students with regional-language textbooks, grandparents with old favourites, parents reading with their children, and anyone with a shelf of books in a language they read slowly.",
  },
];

const PRODUCTS = ["Sarvam Vision", "Bulbul", "Saaras", "Sarvam Translate", "Sarvam 105B", "Sarvam Prism"];

const STEPS = [
  { name: "Snap", body: "Photograph a printed page in any of 11 Indian languages.", uses: "Sarvam Vision" },
  { name: "Listen", body: "Hear it read aloud: in the book's language, in yours, or both, sentence by sentence. Tap any word to see what it means.", uses: "Bulbul · Translate · Transliterate" },
  { name: "Read along", body: "Read a paragraph out loud yourself. Manan marks the words you stumbled on and plays them slowly.", uses: "Saaras" },
  { name: "Ask", body: "Ask anything about the page, out loud, and hear the answer. If the page doesn't say, Manan won't guess.", uses: "Saaras · Sarvam 105B" },
  { name: "Recall", body: "Keep the page. Over the next days, answer questions on its ideas and words out loud. Prism scores how much you remembered and spaces the next one out.", uses: "Sarvam 105B · Sarvam Prism" },
];

export default function Home() {
  return (
    <main className="overflow-x-clip">
      <Nav overlay />

      {/* Hero */}
      <section className="relative h-[100svh] min-h-[640px] bg-[radial-gradient(120%_90%_at_70%_20%,#f6eeea_0%,#e9dcd8_55%,#d9cac6_100%)]">
        <Hero3D />
        <div className="absolute inset-x-0 bottom-0 px-6 pb-14 md:px-12 md:pb-20">
          <p className="label text-ink/60">Track 01 — Read more books</p>
          <h1 className="display mt-5 text-[clamp(3rem,7.2vw,6rem)]">
            <span className="text-ink/35">Read any page.</span>
            <br />
            Remember it.
          </h1>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink/70">
            Manan reads books in 11 Indian languages aloud, answers your questions about them, and makes sure you still remember them next month.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href="/read" className="rounded-full bg-ink px-6 py-3.5 text-[15px] font-medium text-paper hover:bg-maroon">
              Snap a page →
            </Link>
            <Link href="/read?sample=1" className="border-b border-ink/40 pb-0.5 text-[15px] hover:border-maroon hover:text-maroon">
              Try a sample page →
            </Link>
          </div>
        </div>
      </section>

      {/* Pitch */}
      <section id="pitch" className="bg-[#f3ede4] px-6 py-28 md:px-12">
        <p className="label text-ink/50">Sarvam Year-End Hackathon · Track 01 · Read more books</p>
        <h2 className="display mt-6 text-[clamp(2.6rem,6vw,5rem)]">
          <span className="text-ink/35">The book is in Marathi.</span>
          <br />
          The reader thinks in Hindi.
        </h2>
        <div className="mt-20 grid gap-12 border-t border-ink/10 pt-12 md:grid-cols-3">
          {PITCH.map((p) => (
            <div key={p.title}>
              <h3 className="label text-maroon">{p.title}</h3>
              <p className="mt-4 text-[15px] leading-relaxed text-ink/75">{p.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-wrap items-baseline gap-x-8 gap-y-3 border-t border-ink/10 pt-8">
          <span className="label text-ink/50">Built on</span>
          {PRODUCTS.map((p) => (
            <span key={p} className="display text-xl">
              {p}
            </span>
          ))}
        </div>
      </section>

      {/* Reader preview */}
      <section className="grid items-center gap-16 px-6 py-28 md:grid-cols-2 md:px-12">
        <div>
          <p className="label text-ink/50">01 — The reader</p>
          <h2 className="display mt-6 text-[clamp(2.4rem,5vw,4.2rem)]">
            <span className="text-ink/35">Every line lit up.</span>
            <br />
            Every word within reach.
          </h2>
          <p className="mt-6 max-w-md text-[16px] leading-relaxed text-ink/70">
            Listen in the book&apos;s language, in yours, or both, sentence by sentence. Or read it yourself, and Manan marks the words worth practising.
          </p>
        </div>
        <PageDemo />
      </section>

      {/* How it works */}
      <section id="how" className="bg-[#f3ede4] px-6 py-28 md:px-12">
        <p className="label text-ink/50">02 — How it works</p>
        <h2 className="display mt-6 text-[clamp(2.4rem,5vw,4.2rem)]">
          <span className="text-ink/35">Reading is easy.</span>
          <br />
          Remembering is the hard part.
        </h2>
        <ol className="mt-16 border-t border-ink/10">
          {STEPS.map((s, i) => (
            <li key={s.name} className="grid gap-3 border-b border-ink/10 py-8 md:grid-cols-[80px_220px_1fr_260px] md:items-baseline">
              <span className="label text-ink/40">0{i + 1}</span>
              <span className="display text-3xl">{s.name}</span>
              <p className="max-w-lg text-[15px] leading-relaxed text-ink/70">{s.body}</p>
              <span className="label text-ink/45 md:text-right">{s.uses}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Call to action */}
      <section className="flex flex-col items-start justify-between gap-10 bg-[#1d1612] px-6 py-24 text-paper md:flex-row md:items-center md:px-12">
        <h2 className="display text-[clamp(2.6rem,5.5vw,4.6rem)]">
          <span className="text-paper/45">Pick up the book</span>
          <br />
          on your shelf.
        </h2>
        <Link href="/read" className="rounded-full bg-paper px-6 py-3.5 text-[15px] font-medium text-ink hover:bg-saffron">
          Snap a page →
        </Link>
      </section>

      <footer className="bg-[#f3ede4] px-6 pt-10 md:px-12">
        <div className="flex flex-col justify-between gap-3 md:flex-row">
          <p className="text-sm text-ink/70">
            <span className="font-deva">श्रवण · मनन · निदिध्यासन</span> — hear it, reflect on it, keep it
          </p>
          <p className="label text-ink/50">Built on Sarvam AI</p>
        </div>
        <div className="mt-8">
          <Wordmark />
        </div>
      </footer>
    </main>
  );
}
