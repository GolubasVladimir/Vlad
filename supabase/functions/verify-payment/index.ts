import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { checkRateLimit, getClientIdentifier, createRateLimitResponse } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rate limit: 10 requests per minute per IP
const RATE_LIMIT_CONFIG = {
  maxRequests: 10,
  windowMs: 60 * 1000, // 1 minute
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Apply rate limiting
  const clientId = getClientIdentifier(req, "verify");
  const rateLimitResult = checkRateLimit(clientId, RATE_LIMIT_CONFIG);
  
  if (!rateLimitResult.success) {
    console.log(`Rate limit exceeded for ${clientId}`);
    return createRateLimitResponse(rateLimitResult);
  }

  try {
    const { sessionId } = await req.json();

    if (!sessionId) {
      throw new Error("Session ID is required");
    }

    // Validate sessionId format to prevent injection
    if (typeof sessionId !== 'string' || !sessionId.startsWith('cs_')) {
      throw new Error("Invalid session ID format");
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Retrieve session from Stripe - this validates the session exists
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent", "customer", "customer_details", "collected_information"],
    });

    // If session not complete or payment not paid → delete pending order so it never shows up
    const notPaid = session.status !== 'complete' || session.payment_status !== 'paid';
    if (notPaid) {
      console.log(`Session ${sessionId} not paid (status=${session.status}, payment_status=${session.payment_status}). Removing pending order.`);
      await supabaseAdmin
        .from("purchase_orders")
        .delete()
        .eq("stripe_session_id", sessionId)
        .eq("status", "pending");

      return new Response(
        JSON.stringify({
          success: false,
          status: session.payment_status,
          message: "Payment not completed",
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    console.log("Session status: paid");

    // Verify that an order exists with this session ID (prevents arbitrary session lookups)
    const { data: existingOrder, error: lookupError } = await supabaseAdmin
      .from("purchase_orders")
      .select("id, status")
      .eq("stripe_session_id", sessionId)
      .single();

    if (lookupError || !existingOrder) {
      console.error("Order not found for session:", sessionId);
      throw new Error("Order not found for this session");
    }

    // If already processed, backfill shipping_address if missing then return
    if (existingOrder.status === 'paid') {
      const { data: order } = await supabaseAdmin
        .from("purchase_orders")
        .select("*")
        .eq("id", existingOrder.id)
        .single();

      if (order && !order.shipping_address) {
        const sAny = session as any;
        const sDet = sAny.shipping_details || sAny.collected_information?.shipping_details || sAny.shipping || null;
        const cPhone = session.customer_details?.phone || null;
        const a = sDet?.address || null;
        if (a || cPhone) {
          const { data: updated } = await supabaseAdmin
            .from("purchase_orders")
            .update({
              customer_name: sDet?.name || session.customer_details?.name || order.customer_name,
              shipping_address: a ? {
                name: sDet?.name || session.customer_details?.name,
                phone: cPhone,
                address: a.line1, city: a.city, state: a.state, zip: a.postal_code, country: a.country,
              } : { name: order.customer_name, phone: cPhone },
            })
            .eq("id", order.id)
            .select()
            .single();
          return new Response(JSON.stringify({ success: true, order: updated, message: "Backfilled" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200,
          });
        }
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          order,
          message: "Order already confirmed" 
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    // Get payment intent ID
    const paymentIntentId = typeof session.payment_intent === 'string' 
      ? session.payment_intent 
      : session.payment_intent?.id;

    // Extract shipping details — newer Stripe API exposes them under collected_information
    const sessAny = session as any;
    const shippingDetails =
      sessAny.shipping_details ||
      sessAny.collected_information?.shipping_details ||
      sessAny.shipping ||
      null;

    console.log("Shipping details payload:", JSON.stringify(shippingDetails));
    console.log("Customer details payload:", JSON.stringify(session.customer_details));

    const customerPhone = session.customer_details?.phone || null;
    const customerNameFromStripe = shippingDetails?.name || session.customer_details?.name || null;
    const addr = shippingDetails?.address || null;

    // Update order status to paid
    const { data: order, error: updateError } = await supabaseAdmin
      .from("purchase_orders")
      .update({ 
        status: "paid",
        stripe_payment_intent_id: paymentIntentId,
        customer_name: customerNameFromStripe,
        shipping_address: addr ? {
          name: shippingDetails?.name || customerNameFromStripe,
          phone: customerPhone,
          address: addr.line1,
          city: addr.city,
          state: addr.state,
          zip: addr.postal_code,
          country: addr.country,
        } : (customerPhone ? { name: customerNameFromStripe, phone: customerPhone } : null),
      })
      .eq("stripe_session_id", sessionId)
      .eq("status", "pending") // Only update if still pending (idempotency)
      .select()
      .single();

    if (updateError) {
      console.error("Failed to update order:", updateError);
      throw new Error("Failed to update order status");
    }

    console.log("Order updated:", order?.id);

    // === Scădere stoc variante + asociere automată unități IMEI ===
    if (order && Array.isArray(order.items)) {
      try {
        for (const item of order.items as Array<{ product_id?: string; variant_id?: string | null; quantity?: number }>) {
          if (!item.product_id) continue;
          const qty = item.quantity ?? 1;

          // Scădere stoc pe variantă (dacă există variant_id)
          if (item.variant_id) {
            const { data: variant } = await supabaseAdmin
              .from("product_variants")
              .select("stock_quantity")
              .eq("id", item.variant_id)
              .maybeSingle();

            if (variant) {
              const newStock = Math.max(0, (variant.stock_quantity ?? 0) - qty);
              await supabaseAdmin
                .from("product_variants")
                .update({ stock_quantity: newStock })
                .eq("id", item.variant_id);
              console.log(`Variant ${item.variant_id} stock: ${variant.stock_quantity} → ${newStock}`);
            }
          }

          // Caută unități disponibile pentru produs (IMEI)
          const { data: availableUnits } = await supabaseAdmin
            .from("product_units")
            .select("id")
            .eq("product_id", item.product_id)
            .eq("status", "available")
            .order("created_at", { ascending: true })
            .limit(qty);

          if (availableUnits && availableUnits.length > 0) {
            const unitIds = availableUnits.map((u) => u.id);

            await supabaseAdmin
              .from("product_units")
              .update({
                status: "sold",
                sold_to_order_id: order.id,
                sold_at: new Date().toISOString(),
              })
              .in("id", unitIds);

            await supabaseAdmin.from("order_units").insert(
              unitIds.map((uid) => ({
                order_id: order.id,
                product_unit_id: uid,
              }))
            );

            console.log(`Linked ${unitIds.length} units to order ${order.id} for product ${item.product_id}`);
          } else {
            console.warn(`No available units for product ${item.product_id} (need ${qty})`);
          }
        }
      } catch (linkErr) {
        console.error("Error linking product units / decrementing stock:", linkErr);
      }
    }

    // Trigger email notifications
    const emailPayload = {
      orderId: order?.id,
      customerEmail: order?.customer_email,
      customerName: session.shipping_details?.name || order?.customer_name,
      items: order?.items,
      totalAmount: order?.total_amount,
      shippingAddress: order?.shipping_address,
    };

    // Send order confirmation email
    await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-order-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
      },
      body: JSON.stringify({ ...emailPayload, type: "confirmation" }),
    }).catch(err => console.error("Failed to send confirmation email:", err));

    // Send admin notification
    await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-order-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
      },
      body: JSON.stringify({ ...emailPayload, type: "admin_alert" }),
    }).catch(err => console.error("Failed to send admin alert:", err));

    return new Response(
      JSON.stringify({ 
        success: true, 
        order,
        message: "Payment verified and order confirmed" 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: unknown) {
    console.error("Verification error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
