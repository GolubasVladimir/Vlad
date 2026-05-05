import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const apiKey = Deno.env.get("NOVA_POSHTA_API_KEY");
    if (!apiKey) throw new Error("NOVA_POSHTA_API_KEY not configured");

    const { trackingNumber, phone } = await req.json();
    if (!trackingNumber || typeof trackingNumber !== "string") {
      return new Response(JSON.stringify({ error: "trackingNumber required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const npRes = await fetch("https://api.novaposhta.ua/v2.0/json/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        apiKey,
        modelName: "TrackingDocument",
        calledMethod: "getStatusDocuments",
        methodProperties: {
          Documents: [{ DocumentNumber: trackingNumber.trim(), Phone: phone || "" }],
        },
      }),
    });

    const data = await npRes.json();
    if (!data.success) {
      return new Response(JSON.stringify({ error: data.errors?.join(", ") || "Tracking failed", raw: data }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const item = data.data?.[0];
    if (!item) {
      return new Response(JSON.stringify({ error: "Nu s-au găsit date pentru acest cod" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        status: item.Status,
        statusCode: item.StatusCode,
        cityFrom: item.CitySender,
        cityTo: item.CityRecipient,
        warehouseFrom: item.WarehouseSender,
        warehouseTo: item.WarehouseRecipient,
        scheduledDelivery: item.ScheduledDeliveryDate,
        actualDelivery: item.ActualDeliveryDate,
        dateCreated: item.DateCreated,
        documentWeight: item.DocumentWeight,
        recipientFullName: item.RecipientFullName,
        trackingNumber,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("track-nova-poshta error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
