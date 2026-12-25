import { get, set } from "idb-keyval";

export type Card = {
  id: string;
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

export async function dueCards(): Promise<Card[]> {
  const now = Date.now();
  return (await loadCards()).filter((c) => c.due <= now).sort((a, b) => a.due - b.due);
}

export const DAY = 24 * 60 * 60 * 1000;
