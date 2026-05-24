import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { requireAuth, esc } from "../_shared/auth.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL") || "noreply@techflip.app";
const FROM_EMAIL = "TechFlip <noreply@techflip.app>";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ReturnNotification {
  returnId: string;
  orderId: string;
  customerEmail: string;
  customerName?: string;
  productName?: string;
  imei?: string;
  productColor?: string;
  productStorage?: string;
  reason: string;
  description?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const auth = await requireAuth(req);
  if (!auth.authorized) return auth.response!;

  try {
    const body: ReturnNotification = await req.json();
    const {
      returnId, orderId, customerEmail, customerName,
      productName, imei, productColor, productStorage, reason, description,
    } = body;

    const safeReturnId = esc(String(returnId).slice(0, 8).toUpperCase());
    const safeOrderId = esc(String(orderId).slice(0, 8).toUpperCase());

    const subject = `🔄 Cerere retur nouă - #${safeReturnId}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0;">Cerere retur nouă</h1>
        </div>
        <div style="padding: 30px; background: white;">
          <p><strong>ID Retur:</strong> #${safeReturnId}</p>
          <p><strong>Comanda:</strong> #${safeOrderId}</p>
          <p><strong>Client:</strong> ${esc(customerName || "N/A")} (${esc(customerEmail)})</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <h3 style="margin: 0 0 12px;">Detalii produs</h3>
          <p><strong>Produs:</strong> ${esc(productName || "-")}</p>
          ${imei ? `<p><strong>IMEI:</strong> <code>${esc(imei)}</code></p>` : ""}
          ${productColor ? `<p><strong>Culoare:</strong> ${esc(productColor)}</p>` : ""}
          ${productStorage ? `<p><strong>Memorie:</strong> ${esc(productStorage)}</p>` : ""}
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <h3 style="margin: 0 0 12px;">Motiv retur</h3>
          <p><strong>${esc(reason)}</strong></p>
          ${description ? `<p style="background: #f9f9f9; padding: 12px; border-radius: 8px; font-style: italic;">"${esc(description)}"</p>` : ""}
          <p style="margin-top: 24px;">
            <a href="/admin" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px;">Gestionează în Admin</a>
          </p>
        </div>
      </div>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({ from: FROM_EMAIL, to: [ADMIN_EMAIL], subject, html }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Resend error: ${err}`);
    }

    const data = await res.json();
    return new Response(JSON.stringify({ success: true, data }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (e: unknown) {
    console.error("Return notification error:", e);
    const message = e instanceof Error ? e.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
