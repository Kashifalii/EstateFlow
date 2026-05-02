import { ChatUI } from "@/features/ai/components/chat-ui";

export const metadata = {
  title: "AI Assistant"
};

export default function AiAssistantPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          AI real estate assistant
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ask questions, get recommendations, and capture lead details smoothly.
        </p>
      </div>
      <ChatUI />
    </main>
  );
}

