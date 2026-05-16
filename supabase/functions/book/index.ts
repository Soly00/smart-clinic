import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface BookingPayload {
  name?: string;
  phone?: string;
  email?: string;
  service?: string;
  date?: string;
  time?: string;
  symptoms?: string;
  source?: string;
  language?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = (await req.json()) as BookingPayload;

    // Minimal validation
    if (!body || typeof body !== "object") {
      return new Response(JSON.stringify({ error: "Invalid body" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!body.name || !body.phone) {
      return new Response(
        JSON.stringify({ error: "name and phone are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const supabase = createClient(supabaseUrl, supabaseKey);

    const enriched = {
      ...body,
      source: body.source ?? "web",
    };

    // 1. Save to Supabase Database
    const { error: dbError } = await supabase
      .from('bookings')
      .insert([
        {
          name: enriched.name,
          phone: enriched.phone,
          email: enriched.email,
          service: enriched.service,
          booking_date: enriched.date,
          booking_time: enriched.time,
          symptoms: enriched.symptoms,
          source: enriched.source,
          language: enriched.language,
        }
      ]);

    if (dbError) {
      console.error("Supabase insert error:", dbError);
      // We continue to webhooks even if DB insert fails so the clinic still gets notified
    }

    // 2. n8n Webhook logic
    const webhookUrl = Deno.env.get("N8N_BOOKING_WEBHOOK_URL");
    const whatsappUrl = Deno.env.get("N8N_WHATSAPP_WEBHOOK_URL");

    let webhookOk = false;
    let webhookStatus: number | null = null;
    if (webhookUrl) {
      try {
        const r = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...enriched, receivedAt: new Date().toISOString() }),
        });
        webhookStatus = r.status;
        webhookOk = r.ok;
        if (!r.ok) console.error("n8n booking webhook failed", r.status, await r.text());
      } catch (err) {
        console.error("n8n booking webhook error:", err);
      }
    } else {
      console.warn("N8N_BOOKING_WEBHOOK_URL is not configured");
    }

    // Fire-and-forget WhatsApp confirmation if configured
    if (whatsappUrl) {
      fetch(whatsappUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "booking_confirmation", ...enriched }),
      }).catch((e) => console.error("whatsapp webhook error:", e));
    }

    return new Response(
      JSON.stringify({ success: true, webhookDelivered: webhookOk, webhookStatus }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("book error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});