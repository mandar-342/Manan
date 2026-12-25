import { isLang } from "@/lib/languages";
import { HttpError, fail, limit, sarvam } from "@/lib/server/sarvam";

const MAX_BYTES = 4 * 1024 * 1024;

// Turns a short voice clip into text with Saaras.
export async function POST(req: Request) {
  try {
    limit(req, "listen", 30);
    const form = await req.formData().catch(() => null);
    const audio = form?.get("audio");
    const lang = form?.get("lang");
    if (!(audio instanceof File) || !audio.type.startsWith("audio/")) throw new HttpError(400, "Send a voice clip.");
    if (audio.size > MAX_BYTES) throw new HttpError(413, "That clip is too long.");
    if (audio.size < 800) throw new HttpError(400, "That clip was empty. Hold the button while you speak.");

    const res = await sarvam().speechToText.transcribe({
      file: audio,
      model: "saaras:v4",
      mode: "transcribe",
      language_code: isLang(lang) ? lang : "unknown",
    });
    return Response.json({ text: res.transcript ?? "", lang: res.language_code ?? null });
  } catch (err) {
    return fail(err);
  }
}
