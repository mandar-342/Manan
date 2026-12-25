import { fail, limit, readJson, sarvam, text } from "@/lib/server/sarvam";

const LEVELS = ["did not recall it", "recalled a little", "recalled most of it", "recalled all of it"];

// Judges a spoken recall answer with Sarvam Prism and returns a level from 0 to 3.
export async function POST(req: Request) {
  try {
    limit(req, "grade", 30);
    const body = await readJson(req);
    const question = text(body.question, 300, "question");
    const model = text(body.model, 500, "model answer");
    const answer = typeof body.answer === "string" ? body.answer.trim().slice(0, 800) : "";
    if (!answer) return Response.json({ level: 0, confidence: 1 });

    const res = await sarvam().decisions.create({
      model: "sarvam-prism",
      state: { question, model_answer: model, reader_answer: answer },
      questions: {
        recall: {
          type: "score",
          instructions:
            "How much of the model answer's meaning does the reader's answer capture? Ignore wording, language and grammar.",
          criteria: LEVELS,
        },
      },
    });

    const got = res.answers.recall;
    let level = 0;
    let confidence = 0;
    if (got?.type === "score") {
      for (const [key, p] of Object.entries(got.probabilities)) {
        const label = LEVELS.includes(key) ? key : got.legend?.[key];
        const i = LEVELS.indexOf(label ?? "");
        if (i >= 0 && p > confidence) [level, confidence] = [i, p];
      }
    }
    return Response.json({ level, confidence });
  } catch (err) {
    return fail(err);
  }
}
