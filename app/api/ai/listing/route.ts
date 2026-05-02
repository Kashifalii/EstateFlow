import { NextResponse } from "next/server";
import { DEFAULT_GROQ_MODEL, groqChatCompletion } from "@/ai/groq";

export const runtime = "nodejs";

type Body = {
  title: string;
  city: string;
  country: string;
  type: string;
  price: number;
  bedrooms?: number | null;
  bathrooms?: number | null;
  area_sqft?: number | null;
  highlights?: string;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Body | null;
  if (!body?.title || !body.city || !body.country || !body.type || !body.price) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const model = process.env.GROQ_MODEL ?? DEFAULT_GROQ_MODEL;
  const prompt = `Write an SEO-optimized real estate listing description.
Constraints:
- Tone: premium, minimalist, confident
- Avoid hype and emojis
- Output: 1 short headline + 2 short paragraphs + 5 bullet highlights
- Mention location, property type, and who it's ideal for

Property data:
Title: ${body.title}
Location: ${body.city}, ${body.country}
Type: ${body.type}
Price: ${body.price}
Bedrooms: ${body.bedrooms ?? "N/A"}
Bathrooms: ${body.bathrooms ?? "N/A"}
Area (sqft): ${body.area_sqft ?? "N/A"}
Highlights: ${body.highlights ?? "N/A"}`;

  const text = await groqChatCompletion({
    model,
    temperature: 0.5,
    max_tokens: 700,
    messages: [{ role: "user", content: prompt }]
  });

  return NextResponse.json({ description: text }, { headers: { "Cache-Control": "no-store" } });
}

