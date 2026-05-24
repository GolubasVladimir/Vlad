import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { checkRateLimit, getClientIdentifier, createRateLimitResponse } from "../_shared/rate-limit.ts";
import { requireAuth, esc } from "../_shared/auth.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rate limit: 3 requests per minute (internal function)
const RATE_LIMIT_CONFIG = {
  maxRequests: 3,
  windowMs: 60 * 1000, // 1 minute
};

interface SellOrderEmailRequest {
  orderId: string;
  sellerEmail: string;
  sellerName: string;
  sellerPhone?: string;
  deviceInfo: {
    brand: string;
    model: string;
    storage?: string;
    condition: string;
    quotedPrice: number;
  };
  shippingInfo?: {
    address?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
    estimatedMethod?: string;
  };
  type: "seller_confirmation" | "admin_notification" | "offer_accepted" | "offer_rejected" | "device_received" | "payment_sent";
  rejectionReason?: string;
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
  const clientId = getClientIdentifier(req, "sell-order-email");
  const rateLimitResult = checkRateLimit(clientId, RATE_LIMIT_CONFIG);
  
  if (!rateLimitResult.success) {
    console.log(`Rate limit exceeded for ${clientId}`);
    return createRateLimitResponse(rateLimitResult);
  }

  try {
    const payload: SellOrderEmailRequest = await req.json();
    const { orderId, sellerEmail, type } = payload;
    // Sanitize user-controlled string fields before HTML interpolation.
    const sellerName = esc(payload.sellerName || "");
    const sellerPhone = payload.sellerPhone ? esc(payload.sellerPhone) : undefined;
    const safeSellerEmail = esc(sellerEmail);
    const safeOrderIdShort = esc(String(orderId).slice(0, 8).toUpperCase());
    const rejectionReason = payload.rejectionReason ? esc(payload.rejectionReason) : undefined;
    const deviceInfo = {
      ...payload.deviceInfo,
      brand: esc(payload.deviceInfo.brand),
      model: esc(payload.deviceInfo.model),
      storage: payload.deviceInfo.storage ? esc(payload.deviceInfo.storage) : undefined,
      condition: esc(payload.deviceInfo.condition),
    };
    const shippingInfo = payload.shippingInfo
      ? {
          address: payload.shippingInfo.address ? esc(payload.shippingInfo.address) : undefined,
          city: payload.shippingInfo.city ? esc(payload.shippingInfo.city) : undefined,
          state: payload.shippingInfo.state ? esc(payload.shippingInfo.state) : undefined,
          zip: payload.shippingInfo.zip ? esc(payload.shippingInfo.zip) : undefined,
          country: payload.shippingInfo.country ? esc(payload.shippingInfo.country) : undefined,
          estimatedMethod: payload.shippingInfo.estimatedMethod ? esc(payload.shippingInfo.estimatedMethod) : undefined,
        }
      : undefined;

    console.log(`Sending ${type} email for sell order ${orderId}`);

    let subject: string;
    let html: string;
    let to: string[];

    // Format price in MDL
    const formatMDL = (amount: number) => `${amount.toLocaleString('ro-MD', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} MDL`;

    const deviceTable = `
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f5f5f5;">
            <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd;">Detaliu</th>
            <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd;">Valoare</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">Brand</td>
            <td style="padding: 12px; border-bottom: 1px solid #eee; font-weight: bold;">${deviceInfo.brand}</td>
          </tr>
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">Model</td>
            <td style="padding: 12px; border-bottom: 1px solid #eee; font-weight: bold;">${deviceInfo.model}</td>
          </tr>
          ${deviceInfo.storage ? `
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">Memorie</td>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">${deviceInfo.storage}</td>
          </tr>
          ` : ''}
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">Stare</td>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">${deviceInfo.condition}</td>
          </tr>
          <tr style="background: #f0fdf4;">
            <td style="padding: 12px; font-weight: bold;">Preț Oferit</td>
            <td style="padding: 12px; font-weight: bold; color: #22c55e; font-size: 1.2em;">${formatMDL(deviceInfo.quotedPrice)}</td>
          </tr>
        </tbody>
      </table>
    `;

    const shippingTable = shippingInfo ? `
      <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin: 0 0 15px 0; color: #333;">📦 Informații de Ridicare</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${shippingInfo.address ? `
            <tr>
              <td style="padding: 8px 0; color: #666; width: 40%;">Adresă</td>
              <td style="padding: 8px 0; font-weight: 500;">${shippingInfo.address}</td>
            </tr>
            ` : ''}
            ${shippingInfo.city ? `
            <tr>
              <td style="padding: 8px 0; color: #666;">Localitate</td>
              <td style="padding: 8px 0; font-weight: 500;">${shippingInfo.city}</td>
            </tr>
            ` : ''}
            ${shippingInfo.zip ? `
            <tr>
              <td style="padding: 8px 0; color: #666;">Cod poștal</td>
              <td style="padding: 8px 0; font-weight: 500;">${shippingInfo.zip}</td>
            </tr>
            ` : ''}
            ${shippingInfo.country ? `
            <tr>
              <td style="padding: 8px 0; color: #666;">Țară</td>
              <td style="padding: 8px 0; font-weight: 500;">${shippingInfo.country}</td>
            </tr>
            ` : ''}
            <tr>
              <td style="padding: 8px 0; color: #666;">Termen estimat</td>
              <td style="padding: 8px 0; font-weight: 500;">${shippingInfo.estimatedMethod || 'Curier standard (1-2 zile lucrătoare)'}</td>
            </tr>
          </tbody>
        </table>
      </div>
    ` : '';

    // Adresa fixă a depozitului TechFlip pentru livrarea coletelor
    const techflipAddressBox = `
      <div style="background: #fffbeb; padding: 20px; border-radius: 8px; margin: 20px 0; border: 2px solid #f59e0b;">
        <h3 style="margin: 0 0 10px 0; color: #92400e;">📍 Adresa de livrare a coletului</h3>
        <p style="margin: 0 0 6px 0; color: #444; font-weight: bold;">Golubaș Vladimir</p>
        <p style="margin: 0 0 6px 0; color: #444;">str. Lucian Blaga 1</p>
        <p style="margin: 0 0 6px 0; color: #444;">Porumbeni, raionul Criuleni</p>
        <p style="margin: 0; color: #444;">Cod poștal: 4886, Republica Moldova</p>
      </div>
    `;

    switch (type) {
      case "seller_confirmation":
         to = TESTING_MODE ? [TESTING_EMAIL] : [sellerEmail];
        subject = `📨 Oferta ta a fost primită - ${deviceInfo.brand} ${deviceInfo.model} | Comanda #${orderId.slice(0, 8).toUpperCase()}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0;">Oferta ta a fost primită! 📨</h1>
            </div>
            <div style="padding: 30px; background: white; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
               ${TESTING_MODE ? '<div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 12px; border-radius: 8px; margin-bottom: 20px;"><strong>⚠️ MOD TESTARE:</strong> Acest email a fost trimis pentru testare. Vânzător real: ' + sellerEmail + '</div>' : ''}
              <p style="font-size: 16px;">Bună ${sellerName || ''},</p>
              <p style="font-size: 16px; color: #444;">Îți mulțumim! Am primit oferta ta de vânzare și aceasta este în <strong>așteptare pentru analiză</strong>. Echipa noastră o va revizui în cel mai scurt timp posibil.</p>
              
              <p style="font-size: 14px; color: #666; margin-top: 20px;"><strong>ID Comandă:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>
              
              <h3 style="color: #333; margin-top: 25px;">Detalii dispozitiv</h3>
              ${deviceTable}
              
              ${shippingTable}
              
              <div style="background: #fffbeb; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #fde68a;">
                <h3 style="margin: 0 0 10px 0; color: #92400e;">⏳ Ce urmează?</h3>
                <ol style="margin: 0; padding-left: 20px; color: #444;">
                  <li style="margin-bottom: 8px;">Echipa noastră analizează oferta ta și prețul propus</li>
                  <li style="margin-bottom: 8px;">Vei primi un email de confirmare imediat ce oferta va fi <strong>acceptată</strong> sau <strong>respinsă</strong></li>
                  <li style="margin-bottom: 8px;">Dacă oferta este acceptată, vei primi instrucțiunile complete pentru expedierea dispozitivului</li>
                </ol>
              </div>
              
              <p style="color: #666; font-size: 14px;"><strong>Important:</strong> Te rugăm să nu expediezi încă dispozitivul. Așteaptă confirmarea oficială prin email înainte de a trimite coletul.</p>
              
              <p style="color: #666; font-size: 14px;">Dacă ai întrebări, echipa noastră de suport îți stă la dispoziție.</p>
              
              <p style="margin-top: 30px;">Cu stimă,<br><strong>Echipa TechFlip</strong></p>
            </div>
          </div>
        `;
        break;

      case "admin_notification":
        to = [ADMIN_EMAIL];
        subject = `🔔 Vânzare Nouă - ${deviceInfo.brand} ${deviceInfo.model} - ${formatMDL(deviceInfo.quotedPrice)}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #1f2937; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0;">Vânzare nouă de dispozitiv 📱</h1>
            </div>
            <div style="padding: 30px; background: white; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
              <p style="font-size: 14px; color: #666;"><strong>ID Comandă:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>
              
              <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin: 0 0 15px 0; color: #333;">👤 Informații vânzător</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tbody>
                    <tr>
                      <td style="padding: 8px 0; color: #666; width: 30%;">Nume</td>
                      <td style="padding: 8px 0; font-weight: 500;">${sellerName || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #666;">Email</td>
                      <td style="padding: 8px 0; font-weight: 500;">${sellerEmail}</td>
                    </tr>
                    ${sellerPhone ? `
                    <tr>
                      <td style="padding: 8px 0; color: #666;">Telefon</td>
                      <td style="padding: 8px 0; font-weight: 500;">${sellerPhone}</td>
                    </tr>
                    ` : ''}
                  </tbody>
                </table>
              </div>
              
              <h3 style="color: #333;">📱 Detalii dispozitiv</h3>
              ${deviceTable}
              
              ${shippingTable}
              
              <div style="margin-top: 25px;">
                <a href="/admin" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 500;">Vezi în panoul de administrare</a>
              </div>
            </div>
          </div>
        `;
        break;

      case "offer_accepted":
        to = TESTING_MODE ? [TESTING_EMAIL] : [sellerEmail];
        subject = `🎉 Oferta ta pentru ${deviceInfo.brand} ${deviceInfo.model} a fost acceptată`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0;">Ofertă acceptată! 🎉</h1>
            </div>
            <div style="padding: 30px; background: white; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
              ${TESTING_MODE ? '<div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 12px; border-radius: 8px; margin-bottom: 20px;"><strong>⚠️ MOD TESTARE:</strong> Acest email a fost trimis pentru testare. Vânzător real: ' + sellerEmail + '</div>' : ''}
              <p style="font-size: 16px;">Bună ${sellerName || ''},</p>
              <p style="font-size: 16px; color: #444;">Veste bună! Am verificat dispozitivul tău și am acceptat oferta. Iată detaliile:</p>
              
              <p style="font-size: 14px; color: #666; margin-top: 20px;"><strong>ID Comandă:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>
              
              <h3 style="color: #333; margin-top: 25px;">Detalii dispozitiv</h3>
              ${deviceTable}
              
              <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border: 2px solid #22c55e;">
                <h3 style="margin: 0 0 10px 0; color: #166534;">✅ Pașii următori</h3>
                <ol style="margin: 0; padding-left: 20px; color: #444;">
                  <li style="margin-bottom: 8px;"><strong>Ambalare:</strong> Împachetați dispozitivul în siguranță, pe cât posibil în cutia originală, pentru a preveni orice deteriorare în timpul transportului.</li>
                  <li style="margin-bottom: 8px;"><strong>Accesorii:</strong> Includeți toate accesoriile primite inițial (încărcător, cabluri etc.).</li>
                  <li style="margin-bottom: 8px;"><strong>Preluare:</strong> Reprezentantul firmei de curierat vă va contacta telefonic pentru a stabili detaliile ridicării. Vă rugăm să aveți coletul pregătit pentru predare.</li>
                  <li style="margin-bottom: 8px;">După ce primim și verificăm dispozitivul, plata ta de <strong style="color: #22c55e;">${formatMDL(deviceInfo.quotedPrice)}</strong> va fi procesată în 1-2 zile lucrătoare.</li>
                </ol>
              </div>
              
              <p style="color: #666; font-size: 14px;">Termenul de livrare este de <strong>1-2 zile lucrătoare</strong>. Dacă ai întrebări, echipa noastră de suport îți stă la dispoziție.</p>
              
              <p style="margin-top: 30px;">Cu stimă,<br><strong>Echipa TechFlip</strong></p>
            </div>
          </div>
        `;
        break;

      case "offer_rejected":
        to = TESTING_MODE ? [TESTING_EMAIL] : [sellerEmail];
        subject = `Actualizare privind oferta ta pentru ${deviceInfo.brand} ${deviceInfo.model}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #1f2937; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0;">Actualizare ofertă</h1>
            </div>
            <div style="padding: 30px; background: white; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
              ${TESTING_MODE ? '<div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 12px; border-radius: 8px; margin-bottom: 20px;"><strong>⚠️ MOD TESTARE:</strong> Acest email a fost trimis pentru testare. Vânzător real: ' + sellerEmail + '</div>' : ''}
              <p style="font-size: 16px;">Bună ${sellerName || ''},</p>
              <p style="font-size: 16px; color: #444;">Îți mulțumim pentru interesul de a-ți vinde dispozitivul. După o analiză atentă, ne pare rău, dar nu putem continua cu oferta ta în acest moment.</p>
              
              <p style="font-size: 14px; color: #666; margin-top: 20px;"><strong>ID Comandă:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>
              
              <h3 style="color: #333; margin-top: 25px;">Detalii dispozitiv</h3>
              ${deviceTable}
              
              ${rejectionReason ? `
              <div style="background: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #fecaca;">
                <h3 style="margin: 0 0 10px 0; color: #991b1b;">Motiv</h3>
                <p style="margin: 0; color: #444;">${rejectionReason}</p>
              </div>
              ` : ''}
              
              <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin: 0 0 10px 0; color: #1e40af;">💡 Ce poți face în continuare</h3>
                <ul style="margin: 0; padding-left: 20px; color: #444;">
                  <li style="margin-bottom: 8px;">Trimite o nouă ofertă cu detalii actualizate ale dispozitivului</li>
                  <li style="margin-bottom: 8px;">Încearcă o altă categorie de dispozitiv</li>
                  <li style="margin-bottom: 8px;">Contactează echipa de suport pentru mai multe informații</li>
                </ul>
              </div>
              
              <p style="color: #666; font-size: 14px;">Îți mulțumim pentru înțelegere și sperăm să colaborăm în viitor!</p>
              
              <p style="margin-top: 30px;">Cu stimă,<br><strong>Echipa TechFlip</strong></p>
            </div>
          </div>
        `;
        break;

      case "device_received":
        to = TESTING_MODE ? [TESTING_EMAIL] : [sellerEmail];
        subject = `📦 Dispozitivul tău a fost primit - ${deviceInfo.brand} ${deviceInfo.model}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0;">Colet primit cu succes! 📦</h1>
            </div>
            <div style="padding: 30px; background: white; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
              ${TESTING_MODE ? '<div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 12px; border-radius: 8px; margin-bottom: 20px;"><strong>⚠️ MOD TESTARE:</strong> Vânzător real: ' + sellerEmail + '</div>' : ''}
              <p style="font-size: 16px;">Bună ${sellerName || ''},</p>
              <p style="font-size: 16px; color: #444;">Te informăm că <strong>dispozitivul tău a fost primit</strong> în depozitul nostru. Echipa noastră îl va analiza cu atenție în următoarele 24-48 de ore.</p>

              <p style="font-size: 14px; color: #666; margin-top: 20px;"><strong>ID Comandă:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>

              <h3 style="color: #333; margin-top: 25px;">Detalii dispozitiv</h3>
              ${deviceTable}

              <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #0ea5e9;">
                <h3 style="margin: 0 0 10px 0; color: #075985;">🔍 Ce urmează</h3>
                <ul style="margin: 0; padding-left: 20px; color: #444; line-height: 1.7;">
                  <li>Dacă totul corespunde descrierii inițiale, vei primi <strong style="color: #0ea5e9;">${formatMDL(deviceInfo.quotedPrice)}</strong>, suma indicată inițial.</li>
                  <li>Dacă starea reală diferă de descriere, te vom <strong>contacta telefonic</strong> pentru un recalcul transparent al ofertei și acordul tău.</li>
                </ul>
              </div>

              <p style="color: #666; font-size: 14px;">Îți mulțumim pentru încrederea acordată echipei TechFlip!</p>

              <p style="margin-top: 30px;">Cu stimă,<br><strong>Echipa TechFlip</strong></p>
            </div>
          </div>
        `;
        break;

      case "payment_sent":
        to = TESTING_MODE ? [TESTING_EMAIL] : [sellerEmail];
        subject = `💸 Plata a fost inițiată - ${formatMDL(deviceInfo.quotedPrice)}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0;">Plata a fost trimisă! 💸</h1>
            </div>
            <div style="padding: 30px; background: white; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
              ${TESTING_MODE ? '<div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 12px; border-radius: 8px; margin-bottom: 20px;"><strong>⚠️ MOD TESTARE:</strong> Vânzător real: ' + sellerEmail + '</div>' : ''}
              <p style="font-size: 16px;">Bună ${sellerName || ''},</p>
              <p style="font-size: 16px; color: #444;">Avem o veste excelentă: <strong>transferul bancar a fost inițiat</strong> către contul tău!</p>

              <div style="background: #f0fdf4; padding: 24px; border-radius: 12px; margin: 20px 0; text-align: center; border: 2px solid #22c55e;">
                <p style="margin: 0; color: #166534; font-size: 14px;">Sumă transferată</p>
                <p style="margin: 8px 0 0 0; color: #16a34a; font-size: 32px; font-weight: bold;">${formatMDL(deviceInfo.quotedPrice)}</p>
              </div>

              <p style="font-size: 14px; color: #666;"><strong>ID Comandă:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>

              <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
                <h3 style="margin: 0 0 10px 0; color: #1e40af;">🏦 Termen de procesare</h3>
                <p style="margin: 0; color: #444; line-height: 1.6;">Banii pot ajunge în contul tău în <strong>5-7 zile lucrătoare</strong>. Termenul exact depinde de banca la care ești deservit și de procesările interbancare.</p>
              </div>

              <p style="color: #666; font-size: 14px;">Îți mulțumim că ai ales TechFlip! Așteptăm cu drag să te revedem.</p>

              <p style="margin-top: 30px;">Cu stimă,<br><strong>Echipa TechFlip</strong></p>
            </div>
          </div>
        `;
        break;

      default:
        throw new Error(`Tip email necunoscut: ${type}`);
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
