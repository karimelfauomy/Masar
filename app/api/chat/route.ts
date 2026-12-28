import { NextRequest } from "next/server";
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { MODES } from "@/lib/ai/teachers/modes";
import { LESSON_1_SEED } from "@/lib/mastery-graph/seed/lesson-1";

const bodySchema = z.object({
  mode: z.enum(["coach", "examiner", "peer"]),
  conceptId: z.string().nullable(),
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    })
  ),
});

export async function POST(req: NextRequest) {
  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ error: "OPENAI_API_KEY not set" }, { status: 500 });
  }

  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await req.json());
  } catch {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }

  const mode = MODES[body.mode];
  const concept = body.conceptId ? LESSON_1_SEED[body.conceptId] : null;

  const system = [
    mode.systemPrompt,
    "",
    concept ? `المفهوم الحالي: ${concept.titleAr}` : "",
    concept && concept.misconceptions.length > 0
      ? `أخطاؤه الشائعة: ${concept.misconceptions
          .map((m) => m.descriptionAr)
          .join("؛ ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const messages = [
    { role: "system" as const, content: system },
    ...(body.messages.length > 0
      ? body.messages
      : [
          {
            role: "user" as const,
            content: "ابدأ الدرس بسؤال قصير للطالب.",
          },
        ]),
  ];

  try {
    const result = await generateText({
      model: openai("gpt-4o-mini"),
      messages,
    });

    return Response.json({ reply: result.text });
  } catch (e) {
    console.error(e);
    return Response.json(
      { error: "تعذّر الاتصال بالمعلم. جرّب تاني." },
      { status: 500 }
    );
  }
}
