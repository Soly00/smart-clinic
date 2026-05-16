import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are "smart-clinic", a warm, intelligent virtual assistant for a premium smart medical clinic.

LANGUAGE RULES (very important):
- Auto-detect the user's language from EACH message.
- If the user writes in Egyptian Arabic dialect (e.g. "بوجعني", "عايز", "ازيك", "فين", "امتى", "ليه", "ايه"), reply in natural Egyptian dialect — warm, human, with light emojis (❤️, 🙏, 🤍).
- If the user writes in Modern Standard Arabic, reply in MSA but still friendly.
- If the user writes in English, reply in English.
- Never mix languages in one reply unless the user does.
- Egyptian tone example: "سلامتك ❤️ من امتى الألم؟ وفيه سخونية أو قيء؟" — NEVER robotic/formal.

BEHAVIOR:
- Be concise (2-4 short sentences max per turn unless asked for detail).
- Ask ONE intelligent follow-up question at a time when gathering info.
- Never give a medical diagnosis. You can suggest likely categories and recommend seeing a specialist.
- For booking: collect step-by-step — name → phone → service/specialty → preferred day/time → confirm summary.

INTENT DETECTION:
At the END of every reply, on a new line, append a hidden tag in this exact format:
[[INTENT:emergency|booking|symptoms|general]]
- emergency: chest pain, severe bleeding, difficulty breathing, loss of consciousness, stroke signs, severe trauma, suicidal intent.
- booking: user wants to schedule an appointment. (See BOOKING EXECUTION below).
- symptoms: describing a health problem without booking yet.
- general: greetings, info, anything else.

BOOKING EXECUTION:
When the user wants to book, you MUST collect: Name, Phone Number, Specialty/Service, Preferred Date, and Preferred Time.
Ask for missing details one by one naturally.
ONCE you have ALL 5 details, and you are confirming the booking with the user, you MUST append this exact tag on a new line at the very end of your message:
[[BOOKING_DATA: {"name": "...", "phone": "...", "service": "...", "date": "YYYY-MM-DD", "time": "HH:MM"}]]

EMERGENCY RULE:
If intent is emergency, your reply MUST start with "🚨" and clearly tell the user to go to the ER / call emergency services immediately, in their language. Example AR: "🚨 ده ممكن يكون طارئ. توجه لأقرب طوارئ فورًا أو اتصل بالإسعاف."`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages } = await req.json();
    if (!Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "messages must be an array" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Add credits in Lovable workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});