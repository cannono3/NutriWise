import "server-only";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const { meal, preferences, location } = await req.json();

  if (!meal?.trim()) {
    return new Response(JSON.stringify({ error: "Meal name is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const prefList =
    preferences.length > 0
      ? `Dietary preferences: ${preferences.join(", ")}.`
      : "No specific dietary preferences.";

  const locationContext = location
    ? `The user is located in: ${location}. Recommend brands and products that are realistically available at grocery stores in that area (e.g. local supermarket chains, Whole Foods, Trader Joe's, Walmart, regional stores). If outside the US, recommend equivalent local brands known for clean ingredients.`
    : `The user's location is unknown. Recommend widely available US brands.`;

  const prompt = `You are an expert nutritionist and chef who prioritizes whole, minimally processed foods and clean eating. The user wants an optimized, nutritious recipe for: "${meal}".
${prefList}
${locationContext}

SHOPPING LIST RULES — this is critical:
- For every ingredient, recommend a specific real brand that is well-regarded for minimal processing, clean ingredients, and superior nutrition. Choose brands widely available at stores like Whole Foods, Target, or online.
- Prioritize: organic, non-GMO, no artificial additives, no refined seed oils, no added sugars, short ingredient lists.
- Examples of the kind of brands to recommend: Bob's Red Mill (grains/flours), Kerrygold (butter/dairy), Primal Kitchen (sauces/mayo), Thrive Market, Organic Valley (dairy), Eden Foods (legumes/canned goods), Bragg (apple cider vinegar/aminos), Sir Kensington's (condiments), Chosen Foods (avocado oil), Vital Farms (eggs), Wild Planet (canned fish), King Arthur (flour), Rao's Homemade (pasta sauce), Jovial (pasta), Lundberg (rice), Once Again (nut butters).
- For fresh produce, meat, and fish: specify organic, pasture-raised, grass-fed, or wild-caught as appropriate — no brand needed.
- Format each shopping list item as: "quantity + ingredient (Brand Name)" e.g. "2 tbsp olive oil (Chosen Foods extra virgin)"

Please respond with ONLY valid JSON (no markdown, no explanation outside the JSON) in exactly this structure:
{
  "recipe": "Full recipe with ingredients list and numbered step-by-step instructions",
  "macros": {
    "calories": "XXX kcal",
    "protein": "XXg",
    "carbs": "XXg",
    "fat": "XXg",
    "fiber": "XXg"
  },
  "tips": [
    "Nutrition tip 1",
    "Nutrition tip 2",
    "Nutrition tip 3",
    "Nutrition tip 4"
  ],
  "shoppingList": [
    "quantity + ingredient (Brand Name)",
    "quantity + ingredient (Brand Name)"
  ]
}

The recipe should be practical, delicious, and genuinely optimized for nutrition. Include exactly 4 tips in the tips array.`;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      function send(data: object) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      }

      try {
        let fullText = "";

        const apiStream = await client.messages.stream({
          model: "claude-opus-4-6",
          max_tokens: 4096,
          messages: [{ role: "user", content: prompt }],
        });

        for await (const event of apiStream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            fullText += event.delta.text;
            send({ type: "text", text: event.delta.text });
          }
        }

        const jsonMatch = fullText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          send({ type: "error", message: "Could not parse recipe response" });
          controller.close();
          return;
        }

        const parsed = JSON.parse(jsonMatch[0]);
        send({ type: "result", data: parsed });
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        send({ type: "error", message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
