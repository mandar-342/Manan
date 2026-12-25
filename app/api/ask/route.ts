import { isLang, langName } from "@/lib/languages";
import { HttpError, askJson, fail, limit, readJson, text } from "@/lib/server/sarvam";

type Answer = { answer?: string; line?: number | null; onPage?: boolean };

// Answers a spoken question using only what is written on the page.
export async function POST(req: Request) {
  try {
    limit(req, "ask", 20);
    const body = await readJson(req, 40_000);
    const question = text(body.question, 400, "question");
    if (!Array.isArray(body.lines) || !body.lines.length) throw new HttpError(400, "Read a page first.");
    const lines = body.lines.slice(0, 80).map((l) => String(l).slice(0, 800));
    if (!isLang(body.from) || !isLang(body.to)) throw new HttpError(400, "Unknown language.");

    const page = lines.map((l, i) => `[${i + 1}] ${l}`).join("\n");
    const res = await askJson<Answer>(
      `You help someone understand one page of a ${langName(body.from)} book. Answer in ${langName(body.to)}, ` +
        `in two or three short spoken sentences, plain words, no lists or symbols. ` +
        `Use only the page. If the page does not answer the question, say so plainly and suggest what to look for instead; do not guess. ` +
        `Reply only with JSON: {"answer": "...", "line": number of the most relevant line or null, "onPage": true or false}`,
      `Page:\n${page}\n\nQuestion: ${question}`,
      500,
    );

    const line = typeof res.line === "number" && res.line >= 1 && res.line <= lines.length ? res.line - 1 : null;
    return Response.json({ answer: String(res.answer ?? "").slice(0, 900), line, onPage: res.onPage !== false });
  } catch (err) {
    return fail(err);
  }
}
