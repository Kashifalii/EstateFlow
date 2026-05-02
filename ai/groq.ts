import "server-only";

import { envServer } from "@/lib/env";

export const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";

type GroqChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type GroqChatRequest = {
  model: string;
  messages: GroqChatMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
};

function resolveModel(model?: string) {
  return model?.trim() || process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
}

function isModelDecommissionedError(text: string) {
  const normalized = text.toLowerCase();
  return (
    normalized.includes("model_decommissioned") ||
    normalized.includes("decommissioned")
  );
}

async function requestGroq(req: GroqChatRequest) {
  const model = resolveModel(req.model);
  let res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${envServer.GROQ_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ ...req, model })
  });

  if (res.ok) {
    return res;
  }

  const txt = await res.text();
  if (isModelDecommissionedError(txt) && model !== DEFAULT_GROQ_MODEL) {
    res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${envServer.GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ ...req, model: DEFAULT_GROQ_MODEL })
    });
    if (res.ok) {
      return res;
    }
    const retryTxt = await res.text().catch(() => "");
    throw new Error(`Groq error (${res.status}): ${retryTxt}`);
  }

  throw new Error(`Groq error (${res.status}): ${txt}`);
}

export async function groqChatCompletion(
  req: Omit<GroqChatRequest, "stream">
): Promise<string> {
  if (!envServer.GROQ_API_KEY) {
    throw new Error("Missing GROQ_API_KEY environment variable");
  }

  const res = await requestGroq({ ...req, stream: false });

  const json = (await res.json()) as any;
  return json?.choices?.[0]?.message?.content ?? "";
}

export async function groqChatCompletionStream(req: GroqChatRequest) {
  if (!envServer.GROQ_API_KEY) {
    throw new Error("Missing GROQ_API_KEY environment variable");
  }

  const res = await requestGroq({ ...req, stream: true });

  if (!res.ok || !res.body) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Groq error (${res.status}): ${txt}`);
  }

  return res.body;
}

