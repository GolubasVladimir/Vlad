import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { checkRateLimit, getClientIdentifier, createRateLimitResponse } from "../_shared/rate-limit.ts";
import { requireAuth, esc } from "../_shared/auth.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rate limit: 3 requests per minute (internal function, called by other functions)
const RATE_LIMIT_CONFIG = {
  maxRequests: 3,
  windowMs: 60 * 1000, // 1 minute
};

interface OrderItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
  battery_option?: 'standard' | 'new';
  battery_fee?: number;
}

interface EmailRequest {
  orderId: string;
  customerEmail: string;
  customerName?: string;
  items: OrderItem[];
  totalAmount: number;
  shippingAddress?: {
    name?: string;
    address?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  type: "confirmation" | "status_update" | "admin_alert";
  newStatus?: string;
  trackingNumber?: string;
}

// Testing mode: All emails go to your Resend account email during development
// To enable production emails, verify your domain at https://resend.com/domains
const TESTING_MODE = false;
const TESTING_EMAIL = Deno.env.get("TESTING_EMAIL") || "delivered@resend.dev";
const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL") || "noreply@techflip.app";
const FROM_EMAIL = "TechFlip <noreply@techflip.app>";

async function sendEmail(to: string[], subject: string, html: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to,
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to send email: ${error}`);
  }

  return res.json();
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const auth = await requireAuth(req);
  if (!auth.authorized) return auth.response!;

  // Apply rate limiting
  const clientId = getClientIdentifier(req, "order-email");
  const rateLimitResult = checkRateLimit(clientId, RATE_LIMIT_CONFIG);
  
  if (!rateLimitResult.success) {
    console.log(`Rate limit exceeded for ${clientId}`);
    return createRateLimitResponse(rateLimitResult);
  }

  try {
    const payload: EmailRequest = await req.json();
    const {
      orderId,
      customerEmail,
      items,
      totalAmount,
      type,
      newStatus,
    } = payload;
    // Sanitize all user-controlled string fields before HTML interpolation.
    const customerName = esc(payload.customerName || "");
    const trackingNumber = payload.trackingNumber ? esc(payload.trackingNumber) : undefined;
    const safeCustomerEmail = esc(customerEmail);
    const safeOrderIdShort = esc(String(orderId).slice(0, 8).toUpperCase());
    const safeItems = items.map((i) => ({ ...i, name: esc(i.name) }));
    const shippingAddress = payload.shippingAddress
      ? {
          name: esc(payload.shippingAddress.name || ""),
          address: esc(payload.shippingAddress.address || ""),
          city: esc(payload.shippingAddress.city || ""),
          state: esc(payload.shippingAddress.state || ""),
          zip: esc(payload.shippingAddress.zip || ""),
          country: esc(payload.shippingAddress.country || ""),
        }
      : undefined;

    console.log(`Sending ${type} email for order ${orderId}`);

    let subject: string;
    let html: string;
    let to: string[];

    const itemsList = items
      .map((item) => {
        const fee = Number(item.battery_fee || 0);
        const hasNewBattery = item.battery_option === 'new' && fee > 0;
        const productLineTotal = item.price * item.quantity;
        const batteryRow = hasNewBattery
          ? `<tr>
              <td style="padding: 8px 12px 8px 24px; border-bottom: 1px solid #eee; color: #666; font-size: 13px;">🔋 Baterie nouă (100% sănătate)</td>
              <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align: center; color: #666; font-size: 13px;">${item.quantity}</td>
              <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align: right; color: #666; font-size: 13px;">+${(fee * item.quantity).toFixed(2)} MDL</td>
            </tr>`
          : '';
        return `<tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">${item.name}</td>
            <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
            <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">${productLineTotal.toFixed(2)} MDL</td>
          </tr>${batteryRow}`;
      })
      .join("");

    const orderTable = `
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f5f5f5;">
            <th style="padding: 12px; text-align: left;">Produs</th>
            <th style="padding: 12px; text-align: center;">Cant.</th>
            <th style="padding: 12px; text-align: right;">Preț</th>
          </tr>
        </thead>
        <tbody>
          ${itemsList}
        </tbody>
        <tfoot>
          <tr style="font-weight: bold; background: #f5f5f5;">
            <td colspan="2" style="padding: 12px;">Total</td>
            <td style="padding: 12px; text-align: right;">${totalAmount.toFixed(2)} MDL</td>
          </tr>
        </tfoot>
      </table>
    `;

    const shippingHtml = shippingAddress
      ? `
        <div style="background: #f9f9f9; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0; color: #333;">Adresă de livrare</h3>
          <p style="margin: 0; color: #666;">
            ${shippingAddress.name || customerName}<br>
            ${shippingAddress.address}<br>
            ${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zip}<br>
            ${shippingAddress.country || ""}
          </p>
        </div>
      `
      : "";

    switch (type) {
      case "confirmation":
        to = TESTING_MODE ? [TESTING_EMAIL] : [customerEmail];
        subject = `✅ Comandă confirmată - #${orderId.slice(0, 8).toUpperCase()}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #14b8a6 0%, #22c55e 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0;">Comandă confirmată! 🎉</h1>
            </div>
            <div style="padding: 30px; background: white;">
              ${TESTING_MODE ? `<div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 12px; border-radius: 8px; margin-bottom: 20px;"><strong>⚠️ MOD TESTARE:</strong> Destinatar real: ${customerEmail}</div>` : ''}
              <p>Bună ${customerName || ""},</p>
              <p>Îți mulțumim pentru comandă! Am primit plata ta și pregătim produsele pentru expediere.</p>
              <p><strong>ID Comandă:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>
              ${orderTable}
              ${shippingHtml}
              <p style="color: #666;">Îți vom trimite un email de confirmare cu informațiile de tracking imediat ce comanda este expediată.</p>
              <p style="color: #666; font-size: 13px;">📦 Reține: ai 30 de zile retur gratuit și 6 luni garanție.</p>
              <p>Cu stimă,<br><strong>Echipa TechFlip</strong></p>
            </div>
          </div>
        `;
        break;

      case "status_update": {
        to = TESTING_MODE ? [TESTING_EMAIL] : [customerEmail];

        // Mesaje personalizate pe status
        let headerTitle = 'Actualizare comandă';
        let headerGradient = 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)';
        let statusBadge = (newStatus || '').toUpperCase();
        let statusColor = '#22c55e';
        let statusBg = '#f0fdf4';
        let statusBorder = '#22c55e';
        let bodyHtml = `<p>Comanda ta a fost actualizată.</p>`;

        if (newStatus === 'shipped') {
          headerTitle = 'Comanda ta a fost expediată! 🚚';
          headerGradient = 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)';
          statusBadge = 'EXPEDIAT';
          statusColor = '#7c3aed';
          statusBg = '#f5f3ff';
          statusBorder = '#a78bfa';
          subject = `🚚 Comanda #${orderId.slice(0, 8).toUpperCase()} a fost expediată`;
          bodyHtml = `
            <p style="font-size: 16px; color: #444;">Produsul tău a fost <strong>predat curierului</strong> și este pe drum către tine!</p>
            <div style="background: #faf5ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #8b5cf6;">
              <h3 style="margin: 0 0 10px 0; color: #6b21a8;">📞 Ce urmează</h3>
              <p style="margin: 0; color: #444; line-height: 1.6;">Curierul te va <strong>telefona cu aproximativ 30 de minute înainte</strong> să ajungă la tine. Te rugăm să fii disponibil pentru a ridica coletul.</p>
            </div>
          `;
        } else if (newStatus === 'delivered') {
          headerTitle = 'Comanda livrată cu succes! ✅';
          headerGradient = 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)';
          statusBadge = 'LIVRAT';
          statusColor = '#16a34a';
          statusBg = '#f0fdf4';
          statusBorder = '#22c55e';
          subject = `✅ Comanda #${orderId.slice(0, 8).toUpperCase()} a fost livrată`;
          bodyHtml = `
            <p style="font-size: 16px; color: #444;">Produsul tău a fost <strong>livrat cu succes</strong>. Îți mulțumim din suflet pentru încrederea acordată TechFlip! 💚</p>
            <div style="background: #fffbeb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
              <h3 style="margin: 0 0 10px 0; color: #92400e;">🛡️ Important - Garanție</h3>
              <p style="margin: 0; color: #444; line-height: 1.6;">Îți reamintim că <strong>garanția nu acoperă daunele fizice</strong> cauzate de utilizator (căzături, lichide, ecran spart etc.). Ai grijă de noul tău dispozitiv!</p>
            </div>
            <p style="color: #666; font-size: 14px;">Dacă ești mulțumit de experiență, te-am bucura să lași o recenzie. Iar dacă apare orice problemă, suntem aici să te ajutăm.</p>
          `;
        } else {
          subject = `Actualizare comandă - #${orderId.slice(0, 8).toUpperCase()} este ${newStatus}`;
        }

        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: ${headerGradient}; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0;">${headerTitle}</h1>
            </div>
            <div style="padding: 30px; background: white; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
              ${TESTING_MODE ? `<div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 12px; border-radius: 8px; margin-bottom: 20px;"><strong>⚠️ MOD TESTARE:</strong> Destinatar real: ${customerEmail}</div>` : ''}
              <p style="font-size: 16px;">Bună ${customerName || ''},</p>
              ${bodyHtml}
              <div style="background: ${statusBg}; border: 1px solid ${statusBorder}; padding: 16px; border-radius: 8px; text-align: center; margin: 20px 0;">
                <p style="font-size: 20px; margin: 0; color: ${statusColor}; font-weight: bold;">${statusBadge}</p>
              </div>
              <p style="font-size: 14px; color: #666;"><strong>ID Comandă:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>
              ${trackingNumber ? `<p style="font-size: 14px; color: #666;"><strong>Număr tracking:</strong> ${trackingNumber}</p>` : ""}
              ${orderTable}
              ${shippingHtml}
              <p style="margin-top: 30px;">Cu stimă,<br><strong>Echipa TechFlip</strong></p>
            </div>
          </div>
        `;
        break;
      }

      case "admin_alert":
        to = [ADMIN_EMAIL];
        subject = `🔔 New Order - #${orderId.slice(0, 8).toUpperCase()} - ${totalAmount.toFixed(2)} MDL`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #1f2937; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0;">New Order Received!</h1>
            </div>
            <div style="padding: 30px; background: white;">
              <p><strong>Order ID:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>
              <p><strong>Customer:</strong> ${customerName || "N/A"}</p>
              <p><strong>Email:</strong> ${customerEmail}</p>
              ${orderTable}
              ${shippingHtml}
              <p><a href="/admin" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px;">View in Admin Dashboard</a></p>
            </div>
          </div>
        `;
        break;

      default:
        throw new Error(`Unknown email type: ${type}`);
    }

    const emailResponse = await sendEmail(to, subject, html);

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: unknown) {
    console.error("Email error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
