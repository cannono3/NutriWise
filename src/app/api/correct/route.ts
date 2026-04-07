import "server-only";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const { meal } = await req.json();

  if (!meal?.trim() || meal.trim().length < 3) {
    return Response.json({ correction: null });
  }

  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const response = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 64,
    messages: [
      {
        role: "user",
        content: `The user typed this meal name: "${meal}"

If this looks like a misspelling of a real, well-known dish, respond with ONLY the correctly spelled dish name — nothing else, no punctuation, no explanation.
If it is already correct, or is not recognizable as any dish even with generous interpretation, respond with exactly: OK`,
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text.trim() : "OK";

  const correction = text === "OK" || text.toLowerCase() === meal.toLowerCase().trim()
    ? null
    : text;

  return Response.json({ correction });
}
