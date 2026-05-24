import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { requireAuth, esc } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const auth = await requireAuth(req);
  if (!auth.authorized) return auth.response!;

  try {
    const { email, fullName } = await req.json();

    if (!email || typeof email !== "string") {
      return new Response(JSON.stringify({ error: "Email lipsă" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!RESEND_API_KEY) {
      console.error("RESEND_API_KEY lipsește");
      return new Response(JSON.stringify({ error: "Configurare email lipsă" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const safeName = esc((fullName && String(fullName).trim()) || "client TechFlip");

    const html = `
<!DOCTYPE html>
<html lang="ro">
<head><meta charset="utf-8"><title>Bun venit la TechFlip</title></head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a;">
  <div style="max-width:600px;margin:0 auto;padding:32px 24px;">
    <h1 style="font-size:26px;margin:0 0 16px;color:#0d9488;">Bun venit la TechFlip, ${safeName}! 🎉</h1>
    <p style="font-size:16px;line-height:1.6;margin:0 0 16px;">
      Ne bucurăm că ai ales TechFlip — platforma #1 din Moldova pentru cumpărarea și vânzarea dispozitivelor tehnologice.
    </p>
    <p style="font-size:16px;line-height:1.6;margin:0 0 16px;">
      Cu contul tău poți:
    </p>
    <ul style="font-size:15px;line-height:1.8;padding-left:20px;margin:0 0 24px;">
      <li>📱 Vinde rapid telefonul tău vechi la cel mai bun preț în MDL</li>
      <li>🛒 Cumperi dispozitive verificate cu garanție</li>
      <li>📦 Urmărești comenzile direct din contul tău</li>
      <li>🎁 Primești reduceri prin programul de loialitate</li>
    </ul>
    <div style="text-align:center;margin:32px 0;">
      <a href="https://techflip.app" style="background-color:#0d9488;color:#ffffff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block;">
        Începe acum
      </a>
    </div>
    <p style="font-size:14px;color:#666;line-height:1.6;margin:24px 0 0;">
      Dacă ai întrebări, scrie-ne oricând. Suntem aici să te ajutăm.
    </p>
    <hr style="border:none;border-top:1px solid #eee;margin:32px 0;" />
    <p style="font-size:12px;color:#999;text-align:center;margin:0;">
      © ${new Date().getFullYear()} TechFlip Moldova. Toate drepturile rezervate.
    </p>
  </div>
</body>
</html>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "TechFlip <noreply@techflip.app>",
        to: [email],
        subject: "Bun venit la TechFlip! 🎉",
        html,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("Resend error:", data);
      return new Response(JSON.stringify({ error: data }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("send-welcome-email error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
