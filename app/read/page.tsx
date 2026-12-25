"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Block } from "@/app/api/page/route";
import { HoldToTalk } from "@/components/HoldToTalk";
import { Nav } from "@/components/Nav";
import { LANGUAGES, isLang, langName, type LangCode } from "@/lib/languages";
import { post, reply, sentences } from "@/lib/client/api";
import { SAMPLE_BOOK, samplePage } from "@/lib/client/sample";
import { check } from "@/lib/client/align";
import { addCards, addWord, logFluency, logPage } from "@/lib/client/store";
import { fetchSpeech, play, say, speechFile, stopVoice, transcribe, unlockAudio } from "@/lib/client/voice";

type Stage = "pick" | "reading" | "page";
// book: the page as written; mine: in the reader's language; both: each sentence, then its meaning.
type Mode = "book" | "mine" | "both";
type Lens = { word: string; x: number; y: number; data?: WordInfo; error?: string };
type WordInfo = { word: string; roman: string | null; meaning: string; simple: string; root: string };
type Coach = { i: number; ok?: boolean[]; said?: string; busy?: boolean; wpm?: number };
type Talk = { question: string; answer?: string; onPage?: boolean };

export default function ReadPage() {
  const [from, setFrom] = useState<LangCode>("mr-IN");
  const [to, setTo] = useState<LangCode>("hi-IN");
  const [stage, setStage] = useState<Stage>("pick");
  const [photo, setPhoto] = useState<string | null>(null);
  const [book, setBook] = useState("");
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [playing, setPlaying] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode>("book");
  const [pace, setPace] = useState(1);
  const translations = useRef(new Map<string, string>());
  const run = useRef(0);
  const [saying, setSaying] = useState<string | null>(null); // translated line being spoken

  const [lens, setLens] = useState<Lens | null>(null);
  const [coach, setCoach] = useState<Coach | null>(null);
  const [talk, setTalk] = useState<Talk | null>(null);
  const [thinking, setThinking] = useState(false);
  const [kept, setKept] = useState<number | null>(null);
  const [keeping, setKeeping] = useState(false);
  const [sharing, setSharing] = useState<string | null>(null);
  const [parcel, setParcel] = useState<{ file: File; note: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const stop = useCallback(() => {
    run.current++;
    stopVoice();
    setPlaying(false);
    setSaying(null);
  }, []);

  const readFile = useCallback(
    async (raw: File, lang: LangCode, name: string) => {
      stop();
      setError(null);
      setKept(null);
      setTalk(null);
      setLens(null);
      setCoach(null);
      setParcel(null);
      setSharing(null);
      setBlocks([]);
      translations.current.clear();
      setBook(name);
      setStage("reading");
      try {
        const file = await shrink(raw);
        setPhoto((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(file);
        });
        const form = new FormData();
        form.append("image", file);
        form.append("lang", lang);
        const { job } = await reply<{ job: string }>(await fetch("/api/page", { method: "POST", body: form }));

        const started = Date.now();
        for (let wait = 1200; ; wait = Math.min(wait * 1.3, 4000)) {
          await new Promise((r) => setTimeout(r, wait));
          const res = await reply<{ state: string; blocks?: Block[] }>(await fetch(`/api/page?job=${encodeURIComponent(job)}`));
          if (res.state === "done") {
            if (!res.blocks?.length) throw new Error("No text found. Try a clearer, closer photo.");
            setBlocks(res.blocks);
            setStage("page");
            logPage().catch(() => {});
            return;
          }
          if (res.state === "failed") throw new Error("Could not read that photo. Try a clearer, closer one.");
          if (Date.now() - started > 120_000) throw new Error("Reading is taking too long. Try again.");
        }
      } catch (e) {
        setError((e as Error).message);
        setStage("pick");
      }
    },
    [stop],
  );

  const trySample = useCallback(async () => {
    unlockAudio();
    setFrom("mr-IN");
    await readFile(await samplePage(), "mr-IN", SAMPLE_BOOK);
  }, [readFile]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const a = params.get("from");
    const b = params.get("to");
    if (isLang(a) || isLang(b)) {
      const t = setTimeout(() => {
        if (isLang(a)) setFrom(a);
        if (isLang(b)) setTo(b);
      }, 0);
      return () => clearTimeout(t);
    }
    if (params.get("sample") === "1") {
      const t = setTimeout(trySample, 0);
      return () => clearTimeout(t);
    }
  }, [trySample]);

  useEffect(() => () => stopVoice(), []);

  async function translate(text: string) {
    if (from === to) return text;
    const hit = translations.current.get(text);
    if (hit) return hit;
    const res = await post<{ text: string }>("/api/translate", { text, from, to });
    translations.current.set(text, res.text);
    return res.text;
  }

  // The list of clips to play for one paragraph, as [text, language] pairs.
  async function clipsFor(i: number, how: Mode): Promise<[string, LangCode][]> {
    const text = blocks[i].text;
    if (how === "book" || from === to) return sentences(text).map((s) => [s, from]);
    if (how === "mine") return sentences(await translate(text)).map((s) => [s, to]);
    const out: [string, LangCode][] = [];
    for (const s of sentences(text)) out.push([s, from], [await translate(s), to]);
    return out;
  }

  async function readFrom(start: number) {
    unlockAudio();
    const me = ++run.current;
    stopVoice();
    setPlaying(true);
    setLens(null);
    const how = mode;
    try {
      for (let i = start; i < blocks.length; i++) {
        if (run.current !== me) return;
        setActive(i);
        const clips = await clipsFor(i, how);
        let next = fetchSpeech(clips[0][0], clips[0][1], pace);
        for (let p = 0; p < clips.length; p++) {
          const url = await next;
          if (p + 1 < clips.length) next = fetchSpeech(clips[p + 1][0], clips[p + 1][1], pace);
          if (run.current !== me) return;
          setSaying(clips[p][1] === from ? null : clips[p][0]);
          await play(url);
        }
      }
      setSaying(null);
      if (run.current === me) setActive(null);
    } catch (e) {
      if (run.current === me) setError((e as Error).message);
    } finally {
      if (run.current === me) setPlaying(false);
    }
  }

  async function openWord(word: string, i: number, e: React.MouseEvent) {
    stop();
    const clean = word.replace(/[।॥,.;:!?"'“”‘’()]/g, "");
    if (!clean) return;
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const at = { word: clean, x: box.left + box.width / 2, y: box.bottom + window.scrollY };
    setLens(at);
    try {
      const data = await post<WordInfo>("/api/word", { word: clean, sentence: blocks[i].text, from, to });
      setLens((l) => (l?.word === clean ? { ...at, data } : l));
      if (data.meaning) addWord({ word: clean, meaning: data.meaning, book: book || "A page", from, to }).catch(() => {});
    } catch (err) {
      setLens((l) => (l?.word === clean ? { ...at, error: (err as Error).message } : l));
    }
  }

  async function ask(clip: Blob) {
    stop();
    setLens(null);
    setThinking(true);
    setError(null);
    try {
      const question = await transcribe(clip, to);
      if (!question.trim()) throw new Error("Didn't catch that. Try again a little closer.");
      setTalk({ question });
      const res = await post<{ answer: string; line: number | null; onPage: boolean }>("/api/ask", {
        question,
        lines: blocks.map((b) => b.text),
        from,
        to,
      });
      setTalk({ question, answer: res.answer, onPage: res.onPage });
      if (res.line !== null && res.line < blocks.length) setActive(res.line);
      setThinking(false);
      await say(res.answer, to);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setThinking(false);
    }
  }

  function startCoach() {
    stop();
    setLens(null);
    setTalk(null);
    setCoach({ i: active ?? 0 });
  }

  async function coachRead(clip: Blob, ms: number) {
    if (!coach) return;
    const i = coach.i;
    setCoach({ i, busy: true });
    setError(null);
    try {
      const said = await transcribe(clip, from);
      const ok = check(blocks[i].text, said);
      // Correct words per minute, the usual measure of reading fluency.
      const wpm = ok.filter(Boolean).length / Math.max(ms / 60000, 0.05);
      if (ok.some(Boolean)) logFluency(wpm).catch(() => {});
      setCoach({ i, said, ok, wpm });
    } catch (e) {
      setCoach({ i });
      setError((e as Error).message);
    }
  }

  async function keep() {
    stop();
    setLens(null);
    setKeeping(true);
    setError(null);
    try {
      const { cards } = await post<{ cards: { q: string; a: string }[] }>("/api/cards", {
        lines: blocks.map((b) => b.text),
        from,
        to,
      });
      await addCards(cards.map((c) => ({ ...c, book: book || "A page", from, to })));
      setKept(cards.length);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setKeeping(false);
    }
  }

  // Turns the page into one audio file in the reader's language and hands it to WhatsApp or the share sheet.
  async function sendToFamily() {
    // Phones only open the share sheet straight after a tap, so preparing and sharing are two taps.
    if (parcel) {
      try {
        await navigator.share({ files: [parcel.file], title: book || "A page", text: parcel.note });
        setSharing(null);
        setParcel(null);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError("Could not open sharing on this device.");
      }
      return;
    }
    stop();
    setError(null);
    setSharing("Preparing the audio…");
    try {
      const text = (await Promise.all(blocks.map((b) => translate(b.text)))).join("\n\n");
      const parts: Blob[] = [];
      let chunk = "";
      for (const s of sentences(text)) {
        if ((chunk + " " + s).length > 1200 && chunk) {
          parts.push(await speechFile(chunk, to, pace));
          chunk = "";
        }
        chunk = chunk ? `${chunk} ${s}` : s;
      }
      if (chunk) parts.push(await speechFile(chunk, to, pace));
      const file = new File(parts, `${(book || "page").replace(/[^\p{L}\p{M}\p{N} -]/gu, "").slice(0, 40) || "page"}.mp3`, { type: "audio/mpeg" });
      const note = `${book || "A page"} — read aloud in ${langName(to)} with Manan.\n\n${text.slice(0, 600)}`;
      if (navigator.canShare?.({ files: [file] })) {
        setParcel({ file, note });
        setSharing("Ready. Tap Share to send it on WhatsApp.");
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(file);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
        setSharing("Audio saved. Attach it in WhatsApp or any chat.");
      }
    } catch (e) {
      setSharing(null);
      if ((e as Error).name !== "AbortError") setError((e as Error).message);
    }
  }

  function pick() {
    unlockAudio();
    if (input.current) {
      input.current.value = "";
      input.current.click();
    }
  }

  return (
    <main className="grain min-h-screen" onClick={() => lens && setLens(null)}>
      <Nav />
      <input
        ref={input}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) readFile(f, from, "My book");
        }}
      />

      <AnimatePresence mode="wait">
        {stage === "pick" && (
          <motion.section
            key="pick"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mx-auto flex max-w-xl flex-col gap-8 px-5 pb-20 pt-10 md:pt-20"
          >
            <h1 className="font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
              Show me the page<span className="text-maroon">.</span>
            </h1>
            <div className="grid grid-cols-2 gap-3">
              <LangSelect label="The book is in" value={from} onChange={setFrom} />
              <LangSelect label="I think in" value={to} onChange={setTo} />
            </div>
            <div className="flex flex-col gap-3">
              <button onClick={pick} className="rounded-2xl bg-maroon px-6 py-5 text-lg font-semibold text-paper hover:bg-ink">
                Snap a page
              </button>
              <button onClick={trySample} className="rounded-2xl border border-ink/20 px-6 py-4 text-ink hover:border-maroon hover:text-maroon">
                No book nearby? Try a sample Marathi page
              </button>
            </div>
            {error && <p className="rounded-xl bg-maroon/10 px-4 py-3 text-maroon">{error}</p>}
            <p className="text-sm text-muted">Hold the phone flat over one page, in good light. Photos are only used to read the page.</p>
          </motion.section>
        )}

        {stage === "reading" && (
          <motion.section
            key="reading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mx-auto flex max-w-md flex-col items-center gap-6 px-5 pt-10"
          >
            <div className="relative w-full overflow-hidden rounded-2xl shadow-2xl shadow-ink/20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {photo && <img src={photo} alt="Your page" className="w-full" />}
              <motion.div
                className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-saffron/40 to-transparent"
                animate={{ top: ["-20%", "100%"] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
            <p className="font-serif text-2xl">Reading the {langName(from)} page…</p>
          </motion.section>
        )}

        {stage === "page" && (
          <motion.section
            key="page"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto grid max-w-6xl gap-8 px-5 pb-40 pt-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:px-10"
          >
            <div className="md:sticky md:top-6 md:self-start">
              <div className="relative overflow-hidden rounded-2xl shadow-2xl shadow-ink/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {photo && <img src={photo} alt="Your page" className="w-full" />}
                {blocks.map((b, i) =>
                  b.box ? (
                    <button
                      key={b.id}
                      aria-label={`Read from paragraph ${i + 1}`}
                      onClick={() => readFrom(i)}
                      className={`absolute rounded-md transition ${
                        active === i ? "bg-saffron/35 ring-2 ring-saffron" : "hover:bg-saffron/15"
                      }`}
                      style={{
                        left: `${b.box[0] * 100}%`,
                        top: `${b.box[1] * 100}%`,
                        width: `${(b.box[2] - b.box[0]) * 100}%`,
                        height: `${(b.box[3] - b.box[1]) * 100}%`,
                      }}
                    />
                  ) : null,
                )}
              </div>
              <p className="mt-3 text-sm text-muted">{book}</p>
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => (playing ? stop() : readFrom(active ?? 0))}
                  className="rounded-full bg-maroon px-6 py-3 font-semibold text-paper hover:bg-ink"
                >
                  {playing ? "Stop" : active !== null ? "Read from here" : "Read it to me"}
                </button>
                {from !== to && (
                  <div className="flex rounded-full border border-ink/15 p-1 text-sm">
                    {(["book", "both", "mine"] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => {
                          stop();
                          setMode(m);
                        }}
                        className={`rounded-full px-3 py-1.5 ${mode === m ? "bg-ink text-paper" : ""}`}
                      >
                        {m === "book" ? langName(from) : m === "mine" ? langName(to) : "Both"}
                      </button>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => (coach ? setCoach(null) : startCoach())}
                  className={`rounded-full border px-4 py-2 text-sm font-medium ${
                    coach ? "border-maroon bg-maroon/10 text-maroon" : "border-ink/15 hover:border-maroon hover:text-maroon"
                  }`}
                >
                  {coach ? "Done reading" : "I'll read it myself"}
                </button>
                <button
                  onClick={sendToFamily}
                  disabled={sharing === "Preparing the audio…"}
                  className="rounded-full border border-ink/15 px-4 py-2 text-sm font-medium hover:border-maroon hover:text-maroon disabled:opacity-50"
                >
                  {parcel ? "Share" : "Send to family"}
                </button>
                <label className="flex items-center gap-2 text-sm text-muted">
                  Speed
                  <input
                    type="range"
                    min={0.7}
                    max={1.3}
                    step={0.1}
                    value={pace}
                    onChange={(e) => setPace(Number(e.target.value))}
                    className="w-20 accent-maroon"
                  />
                </label>
              </div>

              <article className="flex flex-col gap-4">
                {blocks.map((b, i) => {
                  let n = -1;
                  const marks = coach?.i === i ? coach.ok : undefined;
                  return (
                  <p
                    key={b.id}
                    onClick={() => coach && !coach.busy && setCoach({ i })}
                    className={`rounded-xl px-3 py-2 font-deva text-xl leading-[1.9] transition ${
                      coach?.i === i ? "bg-maroon/5 ring-1 ring-maroon/30" : active === i ? "bg-saffron/20" : ""
                    }`}
                  >
                    {b.text.split(/(\s+)/).map((w, k) => {
                      if (/\s/.test(w) || !w) return w;
                      n++;
                      const missed = marks ? marks[n] === false : false;
                      return (
                        <span
                          key={k}
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (missed) say(w.replace(/[।॥,.;:!?"'“”‘’()]/g, ""), from, 0.7).catch(() => {});
                            else openWord(w, i, e);
                          }}
                          className={`cursor-pointer rounded decoration-2 underline-offset-4 ${
                            missed
                              ? "bg-maroon/15 text-maroon underline decoration-maroon decoration-wavy"
                              : marks
                                ? "text-emerald-800"
                                : "decoration-saffron hover:underline"
                          }`}
                        >
                          {w}
                        </span>
                      );
                    })}
                    {active === i && saying && (
                      <span className="mt-2 block border-l-2 border-maroon pl-3 font-deva text-lg leading-relaxed text-maroon">{saying}</span>
                    )}
                  </p>
                  );
                })}
              </article>
              {coach && (
                <div className="rounded-2xl border border-maroon/30 bg-maroon/5 p-5">
                  {coach.ok ? (
                    <CoachResult ok={coach.ok} wpm={coach.wpm} onAgain={() => setCoach({ i: coach.i })} onNext={() => coach.i + 1 < blocks.length && setCoach({ i: coach.i + 1 })} />
                  ) : (
                    <p className="text-ink/80">
                      Hold the button below and read paragraph {coach.i + 1} out loud. Manan will mark any word that needs practice. Tap another paragraph
                      to switch.
                    </p>
                  )}
                </div>
              )}
              <p className="text-sm text-muted">Tap any word for its meaning in {langName(to)}.</p>

              <AnimatePresence>
                {talk && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-2xl bg-ink p-5 text-paper"
                  >
                    <p className="text-sm text-paper/60">You asked</p>
                    <p className="mb-3">{talk.question}</p>
                    {talk.answer ? (
                      <>
                        <p className="font-serif text-xl leading-relaxed">{talk.answer}</p>
                        {talk.onPage === false && <p className="mt-2 text-sm text-saffron">This isn&apos;t on the page, so Manan won&apos;t guess.</p>}
                      </>
                    ) : (
                      <p className="text-paper/60">Thinking…</p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {kept !== null ? (
                <div className="rounded-2xl border border-maroon/30 bg-maroon/5 p-5">
                  <p className="font-serif text-xl">
                    {kept} {kept === 1 ? "idea" : "ideas"} kept. Manan will ask you tomorrow.
                  </p>
                  <Link href="/recall" className="mt-2 inline-block text-maroon underline underline-offset-4">
                    See your recall list
                  </Link>
                </div>
              ) : null}

              {sharing && <p className="text-sm text-ink/70">{sharing}</p>}
              {error && <p className="rounded-xl bg-maroon/10 px-4 py-3 text-maroon">{error}</p>}
            </div>

            <div className="fixed inset-x-0 bottom-0 z-30 flex justify-center gap-3 bg-gradient-to-t from-paper via-paper/95 to-transparent px-4 pb-5 pt-10">
              {coach ? (
                <HoldToTalk label={`Hold and read paragraph ${coach.i + 1}`} busy={coach.busy} onClip={coachRead} onError={setError} />
              ) : (
                <HoldToTalk label={`Hold to ask in ${langName(to)}`} busy={thinking} onClip={ask} onError={setError} />
              )}
              <button
                onClick={keep}
                disabled={keeping || kept !== null}
                className="rounded-full border border-ink/20 bg-paper px-5 py-3 font-medium hover:border-maroon hover:text-maroon disabled:opacity-50"
              >
                {keeping ? "Keeping…" : kept !== null ? "Kept" : "Keep this page"}
              </button>
              <button onClick={() => setStage("pick")} className="hidden rounded-full px-4 py-3 text-muted hover:text-ink sm:block">
                New page
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {lens && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute z-40 w-72 -translate-x-1/2 rounded-2xl bg-ink p-4 text-paper shadow-2xl"
            style={{ left: clampX(lens.x), top: lens.y + 8 }}
          >
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-deva text-2xl">{lens.word}</p>
              <button onClick={() => say(lens.word, from).catch(() => {})} className="text-sm text-saffron hover:underline">
                Hear it
              </button>
            </div>
            {lens.data ? (
              <div className="mt-1 flex flex-col gap-1">
                {lens.data.roman && <p className="text-sm italic text-paper/60">{lens.data.roman}</p>}
                <p className="text-lg">{lens.data.meaning}</p>
                {lens.data.simple && <p className="text-sm text-paper/75">{lens.data.simple}</p>}
                {lens.data.root && lens.data.root !== lens.word && (
                  <p className="text-xs text-paper/50">Root: {lens.data.root}</p>
                )}
                <p className="mt-1 text-xs text-saffron/80">Saved to your word bank</p>
              </div>
            ) : lens.error ? (
              <p className="mt-2 text-sm text-saffron">{lens.error}</p>
            ) : (
              <p className="mt-2 text-sm text-paper/60">Looking it up…</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function CoachResult({ ok, wpm, onAgain, onNext }: { ok: boolean[]; wpm?: number; onAgain: () => void; onNext: () => void }) {
  const good = ok.filter(Boolean).length;
  const all = good === ok.length;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline gap-3">
        <p className="font-serif text-4xl text-maroon">
          {good}/{ok.length}
        </p>
        <p className="text-ink/80">{all ? "Every word, clearly read." : "words read clearly. Tap a marked word to hear it slowly."}</p>
      </div>
      {wpm !== undefined && good > 0 && (
        <p className="text-sm text-ink/70">
          <b className="text-ink">{Math.round(wpm)}</b> correct words a minute. Your week is on the Recall screen.
        </p>
      )}
      <div className="flex gap-2">
        <button onClick={onAgain} className="rounded-full border border-ink/20 px-4 py-2 text-sm hover:border-maroon">
          Try again
        </button>
        <button onClick={onNext} className="rounded-full bg-maroon px-4 py-2 text-sm text-paper">
          Next paragraph
        </button>
      </div>
    </div>
  );
}

function LangSelect({ label, value, onChange }: { label: string; value: LangCode; onChange: (v: LangCode) => void }) {
  return (
    <label className="flex flex-col gap-1 rounded-2xl border border-ink/15 px-4 py-3">
      <span className="text-xs uppercase tracking-widest text-muted">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as LangCode)} className="bg-transparent text-lg outline-none">
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.name} · {l.native}
          </option>
        ))}
      </select>
    </label>
  );
}

function clampX(x: number) {
  if (typeof window === "undefined") return x;
  return Math.min(Math.max(x, 152), window.innerWidth - 152);
}

// Phone photos are large; scale to a size that reads well and uploads fast.
async function shrink(file: File): Promise<File> {
  if (file.size < 1.5 * 1024 * 1024 && /jpe?g|png|webp/.test(file.type)) return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, 2200 / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bitmap.width * scale);
  c.height = Math.round(bitmap.height * scale);
  c.getContext("2d")!.drawImage(bitmap, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.88));
  return blob ? new File([blob], "page.jpg", { type: "image/jpeg" }) : file;
}
