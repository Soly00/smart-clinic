import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const webhookUrl = Deno.env.get("N8N_EMERGENCY_WEBHOOK_URL");

    const payload = {
      ...body,
      receivedAt: new Date().toISOString(),
      severity: "high",
    };

    let delivered = false;
    if (webhookUrl) {
      try {
        const r = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        delivered = r.ok;
        if (!r.ok) console.error("n8n emergency webhook failed", r.status, await r.text());
      } catch (err) {
        console.error("emergency webhook error:", err);
      }
    } else {
      console.warn("N8N_EMERGENCY_WEBHOOK_URL is not configured");
    }

    return new Response(JSON.stringify({ success: true, delivered }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("emergency error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});