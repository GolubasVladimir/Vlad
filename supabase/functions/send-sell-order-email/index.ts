import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { checkRateLimit, getClientIdentifier, createRateLimitResponse } from "../_shared/rate-limit.ts";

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
  type: "seller_confirmation" | "admin_notification" | "offer_accepted" | "offer_rejected";
  rejectionReason?: string;
}

// Testing mode: All emails go to your Resend account email during development
// To enable production emails, verify your domain at https://resend.com/domains
const TESTING_MODE = Deno.env.get("EMAIL_TESTING_MODE") !== "false";
const TESTING_EMAIL = Deno.env.get("TESTING_EMAIL") || "delivered@resend.dev";
const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL") || TESTING_EMAIL;
const FROM_EMAIL = "TechFlip <onboarding@resend.dev>";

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

  // Apply rate limiting
  const clientId = getClientIdentifier(req, "sell-order-email");
  const rateLimitResult = checkRateLimit(clientId, RATE_LIMIT_CONFIG);
  
  if (!rateLimitResult.success) {
    console.log(`Rate limit exceeded for ${clientId}`);
    return createRateLimitResponse(rateLimitResult);
  }

  try {
    const {
      orderId,
      sellerEmail,
      sellerName,
      sellerPhone,
      deviceInfo,
      shippingInfo,
      type,
      rejectionReason,
    }: SellOrderEmailRequest = await req.json();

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
            <td style="padding: 12px; border-bottom: 1px solid #eee;">Stocare</td>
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
        <h3 style="margin: 0 0 15px 0; color: #333;">📦 Shipping Information</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${shippingInfo.address ? `
            <tr>
              <td style="padding: 8px 0; color: #666; width: 40%;">Address</td>
              <td style="padding: 8px 0; font-weight: 500;">${shippingInfo.address}</td>
            </tr>
            ` : ''}
            ${shippingInfo.city ? `
            <tr>
              <td style="padding: 8px 0; color: #666;">City</td>
              <td style="padding: 8px 0; font-weight: 500;">${shippingInfo.city}</td>
            </tr>
            ` : ''}
            ${shippingInfo.state ? `
            <tr>
              <td style="padding: 8px 0; color: #666;">State</td>
              <td style="padding: 8px 0; font-weight: 500;">${shippingInfo.state}</td>
            </tr>
            ` : ''}
            ${shippingInfo.zip ? `
            <tr>
              <td style="padding: 8px 0; color: #666;">ZIP Code</td>
              <td style="padding: 8px 0; font-weight: 500;">${shippingInfo.zip}</td>
            </tr>
            ` : ''}
            ${shippingInfo.country ? `
            <tr>
              <td style="padding: 8px 0; color: #666;">Country</td>
              <td style="padding: 8px 0; font-weight: 500;">${shippingInfo.country}</td>
            </tr>
            ` : ''}
            <tr>
              <td style="padding: 8px 0; color: #666;">Estimated Shipping</td>
              <td style="padding: 8px 0; font-weight: 500;">${shippingInfo.estimatedMethod || 'Standard Ground (5-7 business days)'}</td>
            </tr>
          </tbody>
        </table>
      </div>
    ` : '';

    switch (type) {
      case "seller_confirmation":
         // In testing mode, send to your email; in production, send to actual seller
         to = TESTING_MODE ? [TESTING_EMAIL] : [sellerEmail];
        subject = `✅ Sale Confirmed - ${deviceInfo.brand} ${deviceInfo.model} | Order #${orderId.slice(0, 8).toUpperCase()}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0;">Sale Confirmed! 🎉</h1>
            </div>
            <div style="padding: 30px; background: white; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
               ${TESTING_MODE ? '<div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 12px; border-radius: 8px; margin-bottom: 20px;"><strong>⚠️ TESTING MODE:</strong> This email was sent to your Resend account email for testing. Seller: ' + sellerEmail + '</div>' : ''}
              <p style="font-size: 16px;">Hi ${sellerName || 'there'},</p>
              <p style="font-size: 16px; color: #444;">Great news! Your device sale has been confirmed. Here are the details of your transaction:</p>
              
              <p style="font-size: 14px; color: #666; margin-top: 20px;"><strong>Order ID:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>
              
              <h3 style="color: #333; margin-top: 25px;">Device Details</h3>
              ${deviceTable}
              
              ${shippingTable}
              
              <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin: 0 0 10px 0; color: #1e40af;">📋 Next Steps</h3>
                <ol style="margin: 0; padding-left: 20px; color: #444;">
                  <li style="margin-bottom: 8px;">Pack your device securely in its original box if available</li>
                  <li style="margin-bottom: 8px;">Include all accessories (charger, cables, etc.)</li>
                  <li style="margin-bottom: 8px;">Ship the device using the provided shipping label</li>
                  <li style="margin-bottom: 8px;">Once we receive and verify the device, payment will be processed</li>
                </ol>
              </div>
              
              <p style="color: #666; font-size: 14px;">If you have any questions, please don't hesitate to reach out to our support team.</p>
              
              <p style="margin-top: 30px;">Best regards,<br><strong>The TechFlip Team</strong></p>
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
              <h1 style="color: white; margin: 0;">New Device Sale! 📱</h1>
            </div>
            <div style="padding: 30px; background: white; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
              <p style="font-size: 14px; color: #666;"><strong>Order ID:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>
              
              <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin: 0 0 15px 0; color: #333;">👤 Seller Information</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tbody>
                    <tr>
                      <td style="padding: 8px 0; color: #666; width: 30%;">Name</td>
                      <td style="padding: 8px 0; font-weight: 500;">${sellerName || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #666;">Email</td>
                      <td style="padding: 8px 0; font-weight: 500;">${sellerEmail}</td>
                    </tr>
                    ${sellerPhone ? `
                    <tr>
                      <td style="padding: 8px 0; color: #666;">Phone</td>
                      <td style="padding: 8px 0; font-weight: 500;">${sellerPhone}</td>
                    </tr>
                    ` : ''}
                  </tbody>
                </table>
              </div>
              
              <h3 style="color: #333;">📱 Device Details</h3>
              ${deviceTable}
              
              ${shippingTable}
              
              <div style="margin-top: 25px;">
                <a href="/admin" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 500;">View in Admin Dashboard</a>
              </div>
            </div>
          </div>
        `;
        break;

      case "offer_accepted":
        // In testing mode, send to your email; in production, send to actual seller
        to = TESTING_MODE ? [TESTING_EMAIL] : [sellerEmail];
        subject = `🎉 Great News! Your ${deviceInfo.brand} ${deviceInfo.model} Offer Has Been Accepted`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0;">Offer Accepted! 🎉</h1>
            </div>
            <div style="padding: 30px; background: white; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
              ${TESTING_MODE ? '<div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 12px; border-radius: 8px; margin-bottom: 20px;"><strong>⚠️ TESTING MODE:</strong> This email was sent to your Resend account email for testing. Seller: ' + sellerEmail + '</div>' : ''}
              <p style="font-size: 16px;">Hi ${sellerName || 'there'},</p>
              <p style="font-size: 16px; color: #444;">Great news! We've reviewed your device and accepted your offer. Here are the details:</p>
              
              <p style="font-size: 14px; color: #666; margin-top: 20px;"><strong>Order ID:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>
              
              <h3 style="color: #333; margin-top: 25px;">Device Details</h3>
              ${deviceTable}
              
              <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border: 2px solid #22c55e;">
                <h3 style="margin: 0 0 10px 0; color: #166534;">✅ Next Steps</h3>
                <ol style="margin: 0; padding-left: 20px; color: #444;">
                  <li style="margin-bottom: 8px;">Pack your device securely in its original box if available</li>
                  <li style="margin-bottom: 8px;">Include all accessories (charger, cables, etc.)</li>
                  <li style="margin-bottom: 8px;">Ship the device using the provided shipping label (we'll send it shortly)</li>
                  <li style="margin-bottom: 8px;">Once we receive and verify the device, your payment of <strong style="color: #22c55e;">${formatMDL(deviceInfo.quotedPrice)}</strong> will be processed</li>
                </ol>
              </div>
              
              <p style="color: #666; font-size: 14px;">If you have any questions, please don't hesitate to reach out to our support team.</p>
              
              <p style="margin-top: 30px;">Best regards,<br><strong>The TechFlip Team</strong></p>
            </div>
          </div>
        `;
        break;

      case "offer_rejected":
        // In testing mode, send to your email; in production, send to actual seller
        to = TESTING_MODE ? [TESTING_EMAIL] : [sellerEmail];
        subject = `Update on Your ${deviceInfo.brand} ${deviceInfo.model} Offer`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #1f2937; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0;">Offer Update</h1>
            </div>
            <div style="padding: 30px; background: white; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
              ${TESTING_MODE ? '<div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 12px; border-radius: 8px; margin-bottom: 20px;"><strong>⚠️ TESTING MODE:</strong> This email was sent to your Resend account email for testing. Seller: ' + sellerEmail + '</div>' : ''}
              <p style="font-size: 16px;">Hi ${sellerName || 'there'},</p>
              <p style="font-size: 16px; color: #444;">Thank you for your interest in selling your device. After careful review, we're unable to proceed with your offer at this time.</p>
              
              <p style="font-size: 14px; color: #666; margin-top: 20px;"><strong>Order ID:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>
              
              <h3 style="color: #333; margin-top: 25px;">Device Details</h3>
              ${deviceTable}
              
              ${rejectionReason ? `
              <div style="background: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #fecaca;">
                <h3 style="margin: 0 0 10px 0; color: #991b1b;">Reason</h3>
                <p style="margin: 0; color: #444;">${rejectionReason}</p>
              </div>
              ` : ''}
              
              <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin: 0 0 10px 0; color: #1e40af;">💡 What You Can Do</h3>
                <ul style="margin: 0; padding-left: 20px; color: #444;">
                  <li style="margin-bottom: 8px;">Submit a new offer with updated device details</li>
                  <li style="margin-bottom: 8px;">Try a different device category</li>
                  <li style="margin-bottom: 8px;">Contact our support team for more information</li>
                </ul>
              </div>
              
              <p style="color: #666; font-size: 14px;">We appreciate your understanding and hope to work with you in the future!</p>
              
              <p style="margin-top: 30px;">Best regards,<br><strong>The TechFlip Team</strong></p>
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
