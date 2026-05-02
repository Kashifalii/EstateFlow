"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Msg = { role: "user" | "assistant"; content: string };

async function streamChat(messages: Msg[], onToken: (t: string) => void) {
  const res = await fetch("/api/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages })
  });
  if (!res.ok || !res.body) {
    const txt = await res.text().catch(() => "");
    throw new Error(txt || `Request failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    onToken(decoder.decode(value, { stream: true }));
  }
}

export function ChatUI() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Tell me what you’re looking for (city/area, budget, type, bedrooms) and I’ll suggest a shortlist."
    }
  ]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const canSend = useMemo(
    () => !pending && input.trim().length >= 2,
    [pending, input]
  );

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, []);

  const onSend = useCallback(async () => {
    if (!canSend) return;
    const userMsg: Msg = { role: "user", content: input.trim() };
    setInput("");
    setPending(true);
    setMessages((m) => [...m, userMsg, { role: "assistant", content: "" }]);

    try {
      const base = [...messages, userMsg];
      await streamChat(base, (token) => {
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last?.role === "assistant") {
            next[next.length - 1] = { ...last, content: last.content + token };
          }
          return next;
        });
      });
    } catch (e) {
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last?.role === "assistant" && !last.content) {
          next[next.length - 1] = {
            role: "assistant",
            content:
              "I ran into an issue. Please retry in a moment, or configure GROQ_API_KEY for AI responses."
          };
          return next;
        }
        return [
          ...next,
          {
            role: "assistant",
            content:
              "I ran into an issue. Please retry in a moment, or configure GROQ_API_KEY for AI responses."
          }
        ];
      });
    } finally {
      setPending(false);
      scrollToBottom();
    }
  }, [canSend, input, messages, scrollToBottom]);

  return (
    <div className="grid gap-4">
      <div className="rounded-2xl border bg-card">
        <div className="max-h-[60vh] overflow-auto p-4">
          <div className="space-y-3">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  m.role === "user"
                    ? "ml-auto bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                )}
              >
                {m.content || (pending && m.role === "assistant" ? "…" : "")}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        </div>
        <div className="border-t p-3">
          <div className="flex items-end gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about properties, neighborhoods, pricing…"
              className="min-h-[48px]"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void onSend();
                }
              }}
            />
            <Button
              type="button"
              onClick={() => void onSend()}
              disabled={!canSend}
              size="icon"
              aria-label="Send"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Shift+Enter for a new line.
          </p>
        </div>
      </div>
    </div>
  );
}

