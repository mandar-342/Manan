import { isLang } from "@/lib/languages";
import { HttpError, fail, limit, readJson, sarvam, text } from "@/lib/server/sarvam";

// Translates a passage into the reader's language with Sarvam Translate.
export async function POST(req: Request) {
  try {
    limit(req, "translate", 60);
    const body = await readJson(req);
    const input = text(body.text, 1800, "text");
    if (!isLang(body.from) || !isLang(body.to)) throw new HttpError(400, "Unknown language.");
    if (body.from === body.to) return Response.json({ text: input });

    const res = await sarvam().text.translate({
      input,
      source_language_code: body.from,
      target_language_code: body.to,
      model: "sarvam-translate:v1",
      mode: "modern-colloquial",
    });
    return Response.json({ text: res.translated_text });
  } catch (err) {
    return fail(err);
  }
}
