import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/supabase/server";
import { DEFAULT_GROQ_MODEL, groqChatCompletion } from "@/ai/groq";

export const runtime = "nodejs";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;

  // Base set: published properties
  let seed: any[] = [];

  if (user) {
    const { data: favs } = await supabase
      .from("favorites")
      .select("properties(city,type,price,currency)")
      .eq("user_id", user.id)
      .limit(10);

    seed =
      favs
        ?.map((f: any) => f.properties)
        .filter(Boolean)
        .slice(0, 10) ?? [];
  }

  const preferredCity =
    seed.map((s) => s.city).filter(Boolean)[0] ?? undefined;
  const preferredType =
    seed.map((s) => s.type).filter(Boolean)[0] ?? undefined;
  const avgPrice =
    seed.length > 0
      ? seed.reduce((sum, s) => sum + Number(s.price || 0), 0) / seed.length
      : undefined;

  let q = supabase
    .from("properties")
    .select(
      "id,agent_id,title,description,price,currency,type,bedrooms,bathrooms,area_sqft,address_line1,city,country,lat,lng,status,created_at,updated_at"
    )
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(12);

  if (preferredCity) q = q.eq("city", preferredCity);
  if (preferredType) q = q.eq("type", preferredType);
  if (typeof avgPrice === "number" && Number.isFinite(avgPrice)) {
    q = q.gte("price", Math.max(0, avgPrice * 0.7)).lte("price", avgPrice * 1.3);
  }

  const { data: recs, error } = await q;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  let rationale: string | null = null;
  if (seed.length) {
    const model = process.env.GROQ_MODEL ?? DEFAULT_GROQ_MODEL;
    const prompt = `Given these liked properties, write a 2-sentence rationale for recommended results.
Liked examples (city, type, price):
${seed.map((s) => `- ${s.city} | ${s.type} | ${s.currency} ${s.price}`).join("\n")}
Return only the rationale text.`;
    rationale = await groqChatCompletion({
      model,
      temperature: 0.4,
      max_tokens: 120,
      messages: [{ role: "user", content: prompt }]
    }).catch(() => null);
  }

  return NextResponse.json(
    {
      recommendations: recs ?? [],
      signals: { preferredCity, preferredType, avgPrice: avgPrice ?? null },
      rationale
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

