import { NextResponse } from "next/server";
import { DEFAULT_GROQ_MODEL, groqChatCompletionStream } from "@/ai/groq";
import { parseSseTextStream } from "@/ai/sse";

export const runtime = "nodejs";

type Body = {
  messages: Array<{ role: "user" | "assistant"; content: string }>;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Body | null;
  if (!body?.messages?.length) {
    return NextResponse.json({ error: "Missing messages" }, { status: 400 });
  }

  const model = process.env.GROQ_MODEL ?? DEFAULT_GROQ_MODEL;
  const system = `You are EstateFlow's AI real estate assistant.
Be concise, ask clarifying questions when needed, and capture leads by asking for budget, preferred city/area, property type, bedrooms, and timeline.
If the user asks for recommendations, output a short list of criteria and next steps.`;

  let upstream: ReadableStream<Uint8Array>;
  try {
    upstream = await groqChatCompletionStream({
      model,
      temperature: 0.4,
      messages: [
        { role: "system", content: system },
        ...body.messages.map((m) => ({ role: m.role, content: m.content }))
      ],
      stream: true
    });
  } catch {
    return new Response(
      "AI assistant is temporarily unavailable. Add a valid GROQ_API_KEY in .env.local to enable AI chat.",
      {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store"
        }
      }
    );
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      try {
        for await (const chunk of parseSseTextStream(upstream)) {
          const json = JSON.parse(chunk) as any;
          const token = json?.choices?.[0]?.delta?.content;
          if (typeof token === "string" && token.length) {
            controller.enqueue(encoder.encode(token));
          }
        }
      } catch (e) {
        controller.enqueue(
          encoder.encode("\n\n[Streaming error — please retry]\n")
        );
      } finally {
        controller.close();
      }
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

