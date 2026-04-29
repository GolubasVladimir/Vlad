import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const HOOK_SECRET = Deno.env.get("SEND_EMAIL_HOOK_SECRET");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, webhook-id, webhook-timestamp, webhook-signature",
};

const FROM_EMAIL = "TechFlip <noreply@techflip.app>";

function buildEmail(opts: {
  actionType: string;
  confirmationUrl: string;
  token?: string;
  siteUrl: string;
  recipientEmail: string;
}) {
  const { actionType, confirmationUrl, token, siteUrl, recipientEmail } = opts;

  let title = "Confirmă adresa de email";
  let intro = "Mulțumim că te-ai înregistrat pe TechFlip! Pentru a-ți activa contul, te rugăm să confirmi adresa de email apăsând butonul de mai jos.";
  let buttonText = "Confirmă emailul";
  let subject = "Confirmă-ți contul TechFlip";

  if (actionType === "recovery") {
    title = "Resetează-ți parola";
    intro = "Am primit o cerere de resetare a parolei pentru contul tău TechFlip. Apasă butonul de mai jos pentru a seta o parolă nouă. Dacă nu tu ai făcut această cerere, poți ignora acest email.";
    buttonText = "Resetează parola";
    subject = "Resetare parolă TechFlip";
  } else if (actionType === "magiclink") {
    title = "Autentificare TechFlip";
    intro = "Apasă butonul de mai jos pentru a te autentifica în contul tău TechFlip.";
    buttonText = "Autentifică-te";
    subject = "Link de autentificare TechFlip";
  } else if (actionType === "email_change" || actionType === "email_change_current" || actionType === "email_change_new") {
    title = "Confirmă noua adresă de email";
    intro = "Ai solicitat schimbarea adresei de email pentru contul tău TechFlip. Apasă butonul de mai jos pentru a confirma.";
    buttonText = "Confirmă schimbarea";
    subject = "Confirmă schimbarea adresei de email";
  } else if (actionType === "invite") {
    title = "Ai fost invitat la TechFlip";
    intro = "Ai primit o invitație de a te alătura TechFlip. Apasă butonul de mai jos pentru a-ți activa contul.";
    buttonText = "Acceptă invitația";
    subject = "Invitație TechFlip";
  }

  const html = `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f7f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f7f6;padding:40px 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.05);">
          <tr>
            <td style="background:linear-gradient(135deg,#0d9488 0%,#10b981 100%);padding:32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:700;letter-spacing:-0.5px;">TechFlip</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:40px 32px;">
              <h2 style="margin:0 0 16px;color:#0f172a;font-size:22px;font-weight:600;">${title}</h2>
              <p style="margin:0 0 28px;color:#475569;font-size:15px;line-height:1.6;">${intro}</p>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto;">
                <tr>
                  <td align="center" style="border-radius:10px;background:linear-gradient(135deg,#0d9488 0%,#10b981 100%);">
                    <a href="${confirmationUrl}" target="_blank" style="display:inline-block;padding:14px 32px;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;border-radius:10px;">${buttonText}</a>
                  </td>
                </tr>
              </table>
              <p style="margin:32px 0 8px;color:#64748b;font-size:13px;line-height:1.6;">Sau copiază și deschide următorul link în browser:</p>
              <p style="margin:0 0 24px;word-break:break-all;"><a href="${confirmationUrl}" style="color:#0d9488;font-size:13px;">${confirmationUrl}</a></p>
              ${token ? `<p style="margin:24px 0 0;padding:16px;background-color:#f1f5f9;border-radius:8px;color:#0f172a;font-size:14px;">Codul tău: <strong style="font-size:18px;letter-spacing:2px;">${token}</strong></p>` : ""}
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px;background-color:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;">
              <p style="margin:0 0 8px;color:#64748b;font-size:12px;">Acest email a fost trimis către <strong>${recipientEmail}</strong></p>
              <p style="margin:0;color:#94a3b8;font-size:12px;">© ${new Date().getFullYear()} TechFlip. Toate drepturile rezervate.</p>
              <p style="margin:8px 0 0;"><a href="${siteUrl}" style="color:#0d9488;font-size:12px;text-decoration:none;">${siteUrl.replace(/^https?:\/\//, "")}</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, html };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    const payload = await req.text();
    const headers = Object.fromEntries(req.headers);

    let data: any;

    if (HOOK_SECRET) {
      // Strip "v1,whsec_" prefix if present (Supabase format)
      const secret = HOOK_SECRET.replace(/^v1,whsec_/, "").replace(/^whsec_/, "");
      try {
        const wh = new Webhook(secret);
        data = wh.verify(payload, headers);
      } catch (err) {
        console.error("Webhook signature verification failed:", err);
        return new Response(JSON.stringify({ error: "Invalid signature" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else {
      console.warn("SEND_EMAIL_HOOK_SECRET not set - skipping signature verification");
      data = JSON.parse(payload);
    }

    const user = data.user;
    const emailData = data.email_data;
    const recipientEmail = user?.email;
    const actionType = emailData?.email_action_type || "signup";
    const tokenHash = emailData?.token_hash || "";
    const redirectTo = emailData?.redirect_to || "https://techflip.app";
    const siteUrl = emailData?.site_url || "https://techflip.app";
    const token = emailData?.token;

    if (!recipientEmail) {
      throw new Error("No recipient email in payload");
    }

    const confirmationUrl = `${siteUrl}/auth/v1/verify?token=${tokenHash}&type=${actionType}&redirect_to=${encodeURIComponent(redirectTo)}`;

    const { subject, html } = buildEmail({
      actionType,
      confirmationUrl,
      token,
      siteUrl,
      recipientEmail,
    });

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [recipientEmail],
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Resend error:", errText);
      throw new Error(`Resend API error: ${errText}`);
    }

    const result = await res.json();
    console.log("Auth email sent via Resend:", { actionType, recipientEmail, id: result.id });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("send-auth-email error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
