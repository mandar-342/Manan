import type { SarvamAI } from "sarvamai";
import { isLang } from "@/lib/languages";
import { HttpError, fail, limit, sarvam } from "@/lib/server/sarvam";

export const maxDuration = 60;

const MAX_BYTES = 8 * 1024 * 1024;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const DONE = new Set(["completed", "succeeded", "success", "done", "partial", "partially_completed"]);
const FAILED = new Set(["failed", "error", "cancelled", "canceled"]);

export type Block = { id: string; text: string; box: [number, number, number, number] | null };

// Starts reading a photographed page.
export async function POST(req: Request) {
  try {
    limit(req, "page", 6);
    const form = await req.formData().catch(() => null);
    const image = form?.get("image");
    const lang = form?.get("lang");
    if (!(image instanceof File) || !TYPES.has(image.type)) throw new HttpError(400, "Send a JPEG, PNG or WebP photo.");
    if (image.size > MAX_BYTES) throw new HttpError(413, "That photo is over 8 MB.");
    if (!isLang(lang)) throw new HttpError(400, "Pick the book's language.");

    const job = await sarvam().docAi.parse({
      file: [image],
      language: lang,
      output_format: "json",
      content_type: "printed",
      auto_orient: true,
    });
    return Response.json({ job: job.job_id });
  } catch (err) {
    return fail(err);
  }
}

// Checks on a reading job, and returns the page's blocks once it is done.
export async function GET(req: Request) {
  try {
    limit(req, "page-poll", 90);
    const job = new URL(req.url).searchParams.get("job") ?? "";
    if (!/^[\w-]{6,80}$/.test(job)) throw new HttpError(400, "Bad job id.");

    const status = await sarvam().docAi.getStatus(job);
    const state = String(status.status).toLowerCase();
    if (FAILED.has(state)) return Response.json({ state: "failed" });
    if (!DONE.has(state)) return Response.json({ state: "working" });

    const results = (await sarvam().docAi.getResults(job)) as Partial<SarvamAI.DocAiParseResults>;
    const page = results.documents?.[0]?.pages?.[0];
    if (!page) throw new HttpError(502, "No text found on that page.");
    const w = page?.image_width || 0;
    const h = page?.image_height || 0;

    const blocks: Block[] = (page?.blocks ?? [])
      .filter((b) => b.text?.trim() && !/^(image|figure|picture|page[-_ ]?number|header|footer)$/i.test(b.layout_tag ?? ""))
      .sort((a, b) => (a.reading_order ?? 0) - (b.reading_order ?? 0))
      .map((b, i) => {
        const c = b.coordinates;
        let box: Block["box"] = null;
        if (b.bbox_norm?.length === 4) box = b.bbox_norm as Block["box"];
        else if (c && w && h) box = [(c.x1 ?? 0) / w, (c.y1 ?? 0) / h, (c.x2 ?? 0) / w, (c.y2 ?? 0) / h];
        return { id: b.block_id ?? String(i), text: clean(b.text!), box };
      })
      .filter((b) => b.text);

    return Response.json({ state: "done", blocks });
  } catch (err) {
    return fail(err);
  }
}

function clean(s: string) {
  return s
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_`>|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
