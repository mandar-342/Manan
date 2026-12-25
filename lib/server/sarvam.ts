import "server-only";
import { SarvamAIClient } from "sarvamai";

let client: SarvamAIClient | null = null;

export function sarvam() {
  const apiSubscriptionKey = process.env.SARVAM_API_KEY;
  if (!apiSubscriptionKey) throw new HttpError(503, "Reading is not set up on this server yet.");
  client ??= new SarvamAIClient({ apiSubscriptionKey });
  return client;
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// A small per-address limit so one visitor cannot burn through the credits.
const hits = new Map<string, { count: number; reset: number }>();

export function limit(req: Request, bucket: string, perMinute: number) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + 60_000 });
    if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
    return;
  }
  if (++entry.count > perMinute) throw new HttpError(429, "Too many requests. Wait a minute and try again.");
}

export async function readJson(req: Request, maxBytes = 20_000): Promise<Record<string, unknown>> {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "That request is too large.");
  try {
    const body = JSON.parse(text);
    if (body && typeof body === "object" && !Array.isArray(body)) return body;
  } catch {}
  throw new HttpError(400, "Bad request.");
}

export function text(value: unknown, max: number, field: string): string {
  if (typeof value !== "string" || !value.trim()) throw new HttpError(400, `Missing ${field}.`);
  return value.trim().slice(0, max);
}

// Turns any thrown error into a short JSON reply without leaking internals.
export function fail(err: unknown) {
  if (err instanceof HttpError) return Response.json({ error: err.message }, { status: err.status });
  const status = (err as { statusCode?: number })?.statusCode;
  if (status === 429) return Response.json({ error: "Sarvam is busy right now. Try again shortly." }, { status: 429 });
  if (status === 402) return Response.json({ error: "Out of credits." }, { status: 402 });
  console.error("[api]", status ?? "", err instanceof Error ? err.message : "unknown error");
  return Response.json({ error: "Something went wrong. Try again." }, { status: 502 });
}

// Asks Sarvam 105B for a JSON object and parses it.
export async function askJson<T>(system: string, user: string, maxTokens = 600): Promise<T> {
  const res = await sarvam().chat.completions({
    model: "sarvam-105b",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: 0.2,
    max_tokens: maxTokens,
    reasoning_effort: "low",
    response_format: { type: "json_object" },
  });
  const raw = res.choices[0]?.message?.content ?? "";
  const json = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
  try {
    return JSON.parse(json) as T;
  } catch {
    throw new HttpError(502, "Could not understand the answer. Try again.");
  }
}
