export async function post<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  return reply<T>(res);
}

export async function reply<T>(res: Response): Promise<T> {
  if (res.ok) return res.json();
  const err = await res.json().catch(() => null);
  throw new Error(err?.error ?? "Something went wrong. Try again.");
}

// Splits a passage into sentence-sized pieces for reading aloud.
export function sentences(text: string): string[] {
  const parts = text.match(/[^.!?।॥]+[.!?।॥]*["'”’)]*\s*/g) ?? [text];
  const out: string[] = [];
  for (const p of parts.map((s) => s.trim()).filter(Boolean)) {
    if (out.length && (out[out.length - 1].length < 40 || p.length < 12)) out[out.length - 1] += " " + p;
    else out.push(p);
  }
  return out;
}
