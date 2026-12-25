import Link from "next/link";
import { Mark, Nav } from "@/components/Nav";
import { Hero3D } from "@/components/Hero3D";
import { PageDemo } from "@/components/PageDemo";

const PITCH = [
  {
    title: "The problem",
    body: "Millions of Indians own books in a language they speak well but read slowly. One hard word, no one to ask, and the book goes back on the shelf. What does get read is mostly forgotten within weeks.",
  },
  {
    title: "What Manan does",
    body: "Snap a page. Manan reads it aloud in a natural voice, explains any word in the language you think in, answers your spoken questions from the page itself, and asks you about it again before you forget.",
  },
  {
    title: "Who it is for",
    body: "Students with regional-language textbooks, grandparents with old favourites, and anyone reading in a language that is not quite their own. No account, no setup: just a phone and a book.",
  },
];

const STEPS = [
  { word: "श्रवण", say: "Hear it", body: "Point your camera at the page. Manan reads it line by line, in the book's language or yours." },
  { word: "मनन", say: "Reflect on it", body: "Tap a word for its meaning. Hold the button and ask anything about the page, out loud." },
  { word: "निदिध्यासन", say: "Keep it", body: "Keep the page. Manan picks its key ideas and asks you about them, spacing the questions out as you remember." },
];

const PRODUCTS = [
  ["Sarvam Vision", "reads the photographed page"],
  ["Bulbul", "reads it aloud"],
  ["Saaras", "hears your questions and answers"],
  ["Sarvam Translate", "carries it into your language"],
  ["Sarvam 105B", "explains words and answers questions"],
  ["Sarvam Prism", "judges how much you remembered"],
];

export default function Home() {
  return (
    <main className="grain overflow-x-clip">
      <Nav />

      <section className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-28 pt-8 md:grid-cols-2 md:px-10 md:pt-16">
        <div className="flex flex-col gap-7">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-maroon">Track 01 — Read More Books</p>
          <h1 className="font-serif text-6xl leading-[1.02] tracking-tight md:text-7xl">
            <span className="text-ink/35">Read any page.</span>
            <br />
            Remember it.
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-ink/75">
            Manan reads printed books in 11 Indian languages aloud, explains every hard word in the language you think in, and helps the
            ideas stay with you.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/read" className="rounded-full bg-maroon px-6 py-3.5 font-semibold text-paper hover:bg-ink">
              Snap a page
            </Link>
            <Link href="/read?sample=1" className="rounded-full border border-ink/20 px-6 py-3.5 font-medium hover:border-maroon hover:text-maroon">
              Try a sample page
            </Link>
          </div>
        </div>
        <Hero3D />
      </section>

      <section id="pitch" className="bg-ink px-5 py-24 text-paper md:px-10">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-saffron">Sarvam Year-End Hackathon · Track 01</p>
          <h2 className="mt-5 max-w-3xl font-serif text-4xl leading-tight md:text-6xl">
            <span className="text-paper/40">The book is in Marathi.</span>
            <br />
            The reader thinks in Hindi.
          </h2>
          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {PITCH.map((p) => (
              <div key={p.title} className="border-t border-paper/15 pt-5">
                <h3 className="text-sm uppercase tracking-widest text-saffron">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-paper/80">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-16 px-5 pt-24 md:grid-cols-2 md:px-10">
        <div className="flex flex-col gap-5">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-maroon">See it read</p>
          <h2 className="font-serif text-4xl leading-tight md:text-5xl">Every line lit up as it is read. Every hard word one tap away.</h2>
          <p className="max-w-md leading-relaxed text-ink/75">
            Listen in the book&apos;s language, in yours, or both, sentence by sentence. Or read it yourself and Manan marks the words to practise.
          </p>
        </div>
        <PageDemo />
      </section>

      <section id="how" className="mx-auto max-w-6xl px-5 py-24 md:px-10">
        <h2 className="max-w-2xl font-serif text-4xl leading-tight md:text-5xl">
          Three steps the old way of studying always had.
        </h2>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <div key={s.word} className="rounded-3xl bg-[#fbf5ea] p-7 ring-1 ring-ink/5">
              <p className="text-sm text-muted">0{i + 1}</p>
              <p className="mt-4 font-deva text-4xl text-maroon">{s.word}</p>
              <p className="mt-1 font-serif text-xl italic">{s.say}</p>
              <p className="mt-4 leading-relaxed text-ink/75">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24 md:px-10">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-maroon">Built on Sarvam AI</p>
        <div className="mt-6 grid gap-px overflow-hidden rounded-3xl bg-ink/10 sm:grid-cols-2 md:grid-cols-3">
          {PRODUCTS.map(([name, job]) => (
            <div key={name} className="bg-paper p-6">
              <p className="font-semibold">{name}</p>
              <p className="mt-1 text-ink/65">{job}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-maroon px-5 py-20 text-paper md:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
          <h2 className="font-serif text-5xl leading-[1.05] md:text-6xl">
            Pick up the book
            <br />
            <span className="text-paper/50">on your shelf.</span>
          </h2>
          <Link href="/read" className="rounded-full bg-paper px-7 py-4 font-semibold text-maroon hover:bg-saffron hover:text-ink">
            Snap a page
          </Link>
        </div>
        <div className="mx-auto mt-16 flex max-w-6xl items-center gap-2 border-t border-paper/20 pt-6 text-sm text-paper/70">
          <Mark className="h-5 w-5" /> Manan · मनन — hear it, reflect on it, keep it.
        </div>
      </footer>
    </main>
  );
}
