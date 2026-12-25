import { isLang } from "@/lib/languages";
import { HttpError, fail, limit, readJson, sarvam, text } from "@/lib/server/sarvam";

// Reads a piece of text aloud with Bulbul and returns MP3 audio.
export async function POST(req: Request) {
  try {
    limit(req, "speak", 60);
    const body = await readJson(req);
    const input = text(body.text, 1500, "text");
    if (!isLang(body.lang)) throw new HttpError(400, "Unknown language.");
    const pace = typeof body.pace === "number" ? Math.min(1.4, Math.max(0.6, body.pace)) : 1;

    const res = await sarvam().textToSpeech.convert({
      text: input,
      language_code: body.lang,
      model: "bulbul:v4-flash",
      speaker: "ritu",
      pace,
      output_audio_codec: "mp3",
      enable_cached_responses: true,
    });
    const audio = Buffer.from(res.audios.join(""), "base64");
    return new Response(audio, {
      headers: { "content-type": "audio/mpeg", "cache-control": "private, max-age=86400" },
    });
  } catch (err) {
    return fail(err);
  }
}
