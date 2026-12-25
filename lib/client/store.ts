import { get, set } from "idb-keyval";

export type Card = {
  id: string;
  kind?: "idea" | "word"; // a word card: q is the word, a its meaning
  q: string;
  a: string;
  book: string;
  from: string;
  to: string;
  step: number; // index into GAPS
  due: number; // epoch ms
  made: number;
};

// Days until the next recall, growing as the reader remembers more.
const GAPS = [1, 3, 7, 16, 35];
const KEY = "manan:cards";

export async function loadCards(): Promise<Card[]> {
  return ((await get(KEY)) as Card[] | undefined) ?? [];
}

export async function addCards(cards: Omit<Card, "id" | "step" | "due" | "made">[]) {
  const all = await loadCards();
  const now = Date.now();
  for (const c of cards) all.push({ ...c, id: crypto.randomUUID(), step: 0, due: now + GAPS[0] * DAY, made: now });
  await set(KEY, all);
  return all;
}

// Moves a card along the schedule after a recall graded 0 to 3. Returns days until it comes back.
export async function review(id: string, level: number): Promise<number> {
  const all = await loadCards();
  const card = all.find((c) => c.id === id);
  if (!card) return 0;
  card.step = level >= 2 ? Math.min(card.step + (level === 3 ? 2 : 1), GAPS.length - 1) : 0;
  const days = level === 0 ? 1 : GAPS[card.step];
  card.due = Date.now() + days * DAY;
  await set(KEY, all);
  return days;
}

// Saves a looked-up word so recall can ask about it later. Ignores words already saved.
export async function addWord(w: { word: string; meaning: string; book: string; from: string; to: string }) {
  const all = await loadCards();
  if (all.some((c) => c.kind === "word" && c.q === w.word && c.from === w.from)) return false;
  const now = Date.now();
  all.push({ id: crypto.randomUUID(), kind: "word", q: w.word, a: w.meaning, book: w.book, from: w.from, to: w.to, step: 0, due: now + DAY, made: now });
  await set(KEY, all);
  return true;
}

export async function dueCards(): Promise<Card[]> {
  const now = Date.now();
  return (await loadCards()).filter((c) => c.due <= now).sort((a, b) => a.due - b.due);
}

export const DAY = 24 * 60 * 60 * 1000;

// ---- Reading log: pages per day and read-along fluency, for the streak and the fluency chart.

export type Day = { pages: number; wpm: number[] };
const LOG = "manan:log";

export const dayKey = (t = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export async function loadLog(): Promise<Record<string, Day>> {
  return ((await get(LOG)) as Record<string, Day> | undefined) ?? {};
}

async function touch(change: (d: Day) => void) {
  const log = await loadLog();
  const key = dayKey();
  const day = log[key] ?? { pages: 0, wpm: [] };
  change(day);
  log[key] = day;
  await set(LOG, log);
}

export const logPage = () => touch((d) => void (d.pages += 1));
export const logFluency = (wpm: number) => touch((d) => void d.wpm.push(Math.round(wpm)));

// Days in a row, ending today or yesterday, with at least one page read.
export function streak(log: Record<string, Day>) {
  let n = 0;
  let t = Date.now();
  if (!log[dayKey(t)]?.pages) t -= DAY;
  while (log[dayKey(t)]?.pages) {
    n++;
    t -= DAY;
  }
  return n;
}
