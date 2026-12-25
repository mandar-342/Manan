import { isLang, langName } from "@/lib/languages";
import { HttpError, askJson, fail, limit, readJson, sarvam, text } from "@/lib/server/sarvam";

type Meaning = { meaning?: string; simple?: string; root?: string };

// Explains one word from the page, in the reader's own language.
export async function POST(req: Request) {
  try {
    limit(req, "word", 40);
    const body = await readJson(req);
    const word = text(body.word, 60, "word").replace(/[।॥,.;:!?"'“”‘’()]/g, "");
    const sentence = text(body.sentence, 600, "sentence");
    if (!isLang(body.from) || !isLang(body.to)) throw new HttpError(400, "Unknown language.");
    const from = body.from;
    const to = body.to;

    const [roman, meaning] = await Promise.all([
      from === "en-IN"
        ? Promise.resolve(null)
        : sarvam()
            .text.transliterate({ input: word, source_language_code: from, target_language_code: "en-IN" })
            .then((r) => r.transliterated_text)
            .catch(() => null),
      askJson<Meaning>(
        `You help someone read a ${langName(from)} book. They think best in ${langName(to)}. ` +
          `Explain the given word as it is used in the sentence. Reply only with JSON: ` +
          `{"meaning": "a few words in ${langName(to)}", "simple": "one short line in ${langName(to)} on how it is used here", "root": "the base form of the word in ${langName(from)}, or empty"}`,
        `Word: ${word}\nSentence: ${sentence}`,
        300,
      ),
    ]);

    return Response.json({
      word,
      roman,
      meaning: String(meaning.meaning ?? "").slice(0, 200),
      simple: String(meaning.simple ?? "").slice(0, 300),
      root: String(meaning.root ?? "").slice(0, 60),
    });
  } catch (err) {
    return fail(err);
  }
}
