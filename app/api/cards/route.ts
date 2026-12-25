import { isLang, langName } from "@/lib/languages";
import { HttpError, askJson, fail, limit, readJson } from "@/lib/server/sarvam";

type Cards = { cards?: { q?: string; a?: string }[] };

// Picks the ideas worth keeping from a page and turns them into recall questions.
export async function POST(req: Request) {
  try {
    limit(req, "cards", 10);
    const body = await readJson(req, 40_000);
    if (!Array.isArray(body.lines) || !body.lines.length) throw new HttpError(400, "Read a page first.");
    if (!isLang(body.from) || !isLang(body.to)) throw new HttpError(400, "Unknown language.");
    const page = body.lines.slice(0, 80).map((l) => String(l).slice(0, 800)).join("\n");
    const notes = Array.isArray(body.notes) ? body.notes.slice(0, 10).map((n) => String(n).slice(0, 300)) : [];

    const res = await askJson<Cards>(
      `You help a reader remember a page of a ${langName(body.from)} book. Pick the two or three ideas most worth remembering. ` +
        `For each, write a question the reader can answer out loud from memory, and a short model answer. Both in ${langName(body.to)}, plain spoken words. ` +
        `If the reader left notes, make at least one question about them. Reply only with JSON: {"cards": [{"q": "...", "a": "..."}]}`,
      `Page:\n${page}${notes.length ? `\n\nReader's notes:\n${notes.join("\n")}` : ""}`,
      700,
    );

    const cards = (res.cards ?? [])
      .filter((c) => c.q && c.a)
      .slice(0, 3)
      .map((c) => ({ q: String(c.q).slice(0, 300), a: String(c.a).slice(0, 500) }));
    if (!cards.length) throw new HttpError(502, "Could not pick ideas from this page. Try again.");
    return Response.json({ cards });
  } catch (err) {
    return fail(err);
  }
}
