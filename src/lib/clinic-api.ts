// Lightweight client for the clinic edge functions.
// Streaming chat parser + booking/emergency POST helpers.

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const ANON = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

export type ChatMsg = { role: "user" | "assistant"; content: string };
export type Intent = "emergency" | "booking" | "symptoms" | "general";

const INTENT_RE = /\[\[INTENT:(emergency|booking|symptoms|general)\]\]/i;

export function extractIntent(text: string): { clean: string; intent: Intent | null } {
  const m = text.match(INTENT_RE);
  if (!m) return { clean: text, intent: null };
  return {
    clean: text.replace(INTENT_RE, "").trim(),
    intent: m[1].toLowerCase() as Intent,
  };
}

export async function streamChat({
  messages,
  onDelta,
  onDone,
  onError,
  signal,
}: {
  messages: ChatMsg[];
  onDelta: (chunk: string) => void;
  onDone: (full: string) => void;
  onError?: (err: Error, status?: number) => void;
  signal?: AbortSignal;
}) {
  try {
    const resp = await fetch(`${SUPABASE_URL}/functions/v1/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ANON}`,
      },
      body: JSON.stringify({ messages }),
      signal,
    });

    if (!resp.ok || !resp.body) {
      let msg = "Chat failed";
      try {
        const j = await resp.json();
        if (j?.error) msg = j.error;
      } catch { /* ignore */ }
      onError?.(new Error(msg), resp.status);
      return;
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let full = "";
    let done = false;

    while (!done) {
      const { done: rDone, value } = await reader.read();
      if (rDone) break;
      buffer += decoder.decode(value, { stream: true });
      let idx: number;
      while ((idx = buffer.indexOf("\n")) !== -1) {
        let line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 1);
        if (line.endsWith("\r")) line = line.slice(0, -1);
        if (!line || line.startsWith(":")) continue;
        if (!line.startsWith("data: ")) continue;
        const json = line.slice(6).trim();
        if (json === "[DONE]") {
          done = true;
          break;
        }
        try {
          const parsed = JSON.parse(json);
          const c = parsed.choices?.[0]?.delta?.content as string | undefined;
          if (c) {
            full += c;
            onDelta(c);
          }
        } catch {
          buffer = line + "\n" + buffer;
          break;
        }
      }
    }

    onDone(full);
  } catch (e) {
    if ((e as Error).name === "AbortError") return;
    onError?.(e as Error);
  }
}

export async function postBooking(payload: Record<string, unknown>) {
  const r = await fetch(`${SUPABASE_URL}/functions/v1/book`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ANON}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((data as { error?: string })?.error ?? "Booking failed");
  return data;
}

export async function postEmergency(payload: Record<string, unknown>) {
  const r = await fetch(`${SUPABASE_URL}/functions/v1/emergency`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ANON}`,
    },
    body: JSON.stringify(payload),
  });
  return r.json().catch(() => ({}));
}