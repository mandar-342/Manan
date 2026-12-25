import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PageHead } from "@/components/PageHead";

export const metadata: Metadata = { title: "Help — Manan" };

const TOPICS: { title: string; items: [string, string][] }[] = [
  {
    title: "Getting started",
    items: [
      ["How do I take a good photo of a page?", "Lay the book flat in daylight, hold the phone straight above it and fill the screen with one page. Shadows across the text and pages photographed at a steep angle are the most common reasons for missed lines."],
      ["Do I need an account?", "No. Open the site, snap a page and listen. Nothing asks for your name, email or phone number."],
      ["Can I use it like an app?", "Yes. In Chrome on Android tap ⋮ then “Add to Home screen”. On iPhone, in Safari tap Share then “Add to Home Screen”."],
    ],
  },
  {
    title: "Listening and reading along",
    items: [
      ["What do the three reading buttons do?", "The first reads the page in the book's own language. The second reads it in the language you chose for yourself. Both reads each sentence from the page and then says it again in your language."],
      ["How does the read-along coach score me?", "Tap “I'll read it myself”, hold the button and read the paragraph aloud. Manan compares what it heard with the printed words, marks the ones that need practice and shows how many words a minute you read correctly. Tap a marked word to hear it slowly."],
      ["I hear nothing on my iPhone.", "Check the silent switch on the side of the phone, then tap the play button once more. iPhones only allow sound after you touch the page."],
    ],
  },
  {
    title: "Words, questions and recall",
    items: [
      ["What happens when I tap a word?", "You see it in Latin letters, its meaning in your language as used in that sentence, and its root word. You can hear it spoken. The word is saved to your word bank."],
      ["Can I ask anything?", "Hold the button and ask about the page. Manan answers only from what is printed on it and says so when the page does not have the answer."],
      ["How does recall decide when to ask me again?", "After you keep a page, Manan picks its key ideas. You answer each one out loud; Sarvam Prism scores how much you remembered. Good answers push the next question further away: 1, 3, 7, 16 and then 35 days."],
      ["What is the reading streak?", "Every day you read at least one page counts towards your streak. The goal of ten pages a day is shown on the Recall screen, with your words-per-minute over the last week."],
    ],
  },
  {
    title: "Privacy",
    items: [
      ["Where do my photos go?", "The photo is sent to Sarvam AI to read the text and is not stored by Manan. Speech you record is sent to Sarvam AI to turn it into text. Nothing is sold or shared with anyone else."],
      ["Where are my pages, cards and streak kept?", "On your own phone, in the browser's storage. Clearing the site data removes them. There is no server copy."],
      ["When is the microphone on?", "Only while you hold the button. Let go and recording stops."],
    ],
  },
];

export default function Help() {
  return (
    <main className="min-h-screen">
      <Nav />
      <PageHead crumb="Help" dim="Questions," title="answered." intro="Everything about snapping, listening, reading along, recall and what happens to your data." />
      <div className="grid gap-16 px-6 pb-24 md:grid-cols-[220px_1fr] md:px-12">
        <nav className="label hidden flex-col gap-4 text-ink/55 md:flex">
          {TOPICS.map((t, i) => (
            <a key={t.title} href={`#t${i}`} className="hover:text-maroon">
              {t.title}
            </a>
          ))}
        </nav>
        <div className="flex flex-col gap-16">
          {TOPICS.map((t, i) => (
            <section key={t.title} id={`t${i}`} className="scroll-mt-24">
              <h2 className="display text-3xl">{t.title}</h2>
              <div className="mt-6 border-t border-ink/10">
                {t.items.map(([q, a]) => (
                  <details key={q} className="group border-b border-ink/10 py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px]">
                      {q}
                      <span className="text-xl text-maroon transition group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink/70">{a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <Footer />
    </main>
  );
}
