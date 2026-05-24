import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { requireAuth, esc } from "../_shared/auth.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const FROM_EMAIL = "TechFlip <noreply@techflip.app>";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ReturnStatusEmail {
  returnId: string;
  orderId: string;
  customerEmail: string;
  customerName?: string;
  productName?: string;
  status: "in_review" | "received" | "refunded" | "rejected";
  refundAmount?: number;
  adminNotes?: string;
}

const formatMDL = (n: number) =>
  `${n.toLocaleString("ro-MD", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} MDL`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const auth = await requireAuth(req);
  if (!auth.authorized) return auth.response!;

  try {
    const body: ReturnStatusEmail = await req.json();
    const { returnId, orderId, customerEmail, customerName, productName, status, refundAmount, adminNotes } = body;

    const safeReturnId = esc(String(returnId).slice(0, 8).toUpperCase());
    const safeOrderId = esc(String(orderId).slice(0, 8).toUpperCase());
    const safeName = esc(customerName || "");
    const safeProduct = productName ? esc(productName) : "";
    const safeAdminNotes = adminNotes ? esc(adminNotes) : "";

    let subject = "";
    let title = "";
    let headerColor = "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)";
    let message = "";

    switch (status) {
      case "in_review":
        subject = `🔍 Cererea ta de retur este în analiză - #${safeReturnId}`;
        title = "Cererea ta de retur este în analiză";
        headerColor = "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)";
        message = `Un operator se ocupă deja de cererea ta de retur și vei primi un răspuns în cel mai scurt timp.`;
        break;
      case "received":
        subject = `📦 Coletul tău a ajuns la centrul de verificare - #${safeReturnId}`;
        title = "Coletul a ajuns la centrul de verificare";
        headerColor = "linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)";
        message = `Coletul a ajuns la centrul de verificare. Echipa tehnică inspectează fizic dispozitivul și vei primi un răspuns în cel mai scurt timp.`;
        break;
      case "refunded":
        subject = `✅ Cererea ta de retur a fost acceptată - #${safeReturnId}`;
        title = "Cererea ta de retur a fost acceptată";
        headerColor = "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)";
        message = `Cererea ta de retur a fost acceptată${refundAmount ? ` și suma de <strong>${esc(formatMDL(refundAmount))}</strong> a fost rambursată` : " și rambursarea a fost procesată"}. Banii ar trebui să apară în contul tău în 1-3 zile lucrătoare.`;
        break;
      case "rejected":
        subject = `❌ Cererea ta de retur a fost refuzată - #${safeReturnId}`;
        title = "Cererea ta de retur a fost refuzată";
        headerColor = "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)";
        message = `După analiza atentă a cererii tale de retur, ne pare rău, dar aceasta nu poate fi acceptată${safeAdminNotes ? `.<br/><br/><strong>Motiv:</strong> ${safeAdminNotes}` : "."}`;
        break;
    }

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: ${headerColor}; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0;">${title}</h1>
        </div>
        <div style="padding: 30px; background: white; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
          <p style="font-size: 16px;">Bună ${safeName},</p>
          <p style="font-size: 15px; color: #444; line-height: 1.6;">${message}</p>

          <div style="background: #f9f9f9; padding: 16px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0 0 6px 0; font-size: 13px; color: #666;"><strong>ID Retur:</strong> #${safeReturnId}</p>
            <p style="margin: 0 0 6px 0; font-size: 13px; color: #666;"><strong>Comanda:</strong> #${safeOrderId}</p>
            ${safeProduct ? `<p style="margin: 0; font-size: 13px; color: #666;"><strong>Produs:</strong> ${safeProduct}</p>` : ""}
          </div>

          <p style="color: #666; font-size: 14px;">Dacă ai întrebări, echipa noastră de suport îți stă la dispoziție.</p>
          <p style="margin-top: 30px;">Cu stimă,<br><strong>Echipa TechFlip</strong></p>
        </div>
      </div>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({ from: FROM_EMAIL, to: [customerEmail], subject, html }),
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
    console.error("Return status email error:", e);
    const message = e instanceof Error ? e.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
