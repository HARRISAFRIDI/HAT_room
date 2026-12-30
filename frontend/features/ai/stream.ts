import { ApiError } from "@/lib/api/client";

export type Chat = {
  explanation: string | null;
  turns: { message: string; answer: string }[];
  remaining: number;
};

type Event = {
  delta?: string;
  done?: Chat;
  error?: { status: number; code: string; message: string };
};

export async function streamChat(
  body: Record<string, unknown>,
  signal: AbortSignal,
  onText: (text: string) => void,
): Promise<Chat> {
  const response = await fetch("/api/v1/ai/chat", {
    method: "POST",
    headers: { Accept: "text/event-stream", "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
    cache: "no-store",
  });
  if (!response.ok || !response.body) {
    const result = await response.json().catch(() => null);
    throw new ApiError(response.status, result?.error?.code ?? "http_error",
      result?.error?.message ?? "Cannot reach the tutor. Please try again.");
  }
  // A rolling deployment may briefly serve the previous JSON endpoint.
  if (response.headers.get("content-type")?.includes("application/json")) return response.json();

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let answer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value;
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const event: Event = JSON.parse(line.slice(5));
        if (event.error) throw new ApiError(event.error.status, event.error.code, event.error.message);
        if (event.done) return event.done;
        if (event.delta) {
          answer += event.delta;
          onText(answer);
        }
      }
    }
    throw new ApiError(0, "interrupted", "The connection closed before the answer finished. Please try again.");
  } finally {
    await reader.cancel().catch(() => {});
  }
}
