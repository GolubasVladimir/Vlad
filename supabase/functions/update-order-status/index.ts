import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { checkRateLimit, getClientIdentifier, createRateLimitResponse } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rate limit: 10 requests per minute per admin
const RATE_LIMIT_CONFIG = {
  maxRequests: 10,
  windowMs: 60 * 1000, // 1 minute
};

interface UpdateRequest {
  orderId: string;
  status: string;
  trackingNumber?: string;
  shippingLabelUrl?: string;
  notes?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Apply rate limiting
  const clientId = getClientIdentifier(req, "order-status");
  const rateLimitResult = checkRateLimit(clientId, RATE_LIMIT_CONFIG);
  
  if (!rateLimitResult.success) {
    console.log(`Rate limit exceeded for ${clientId}`);
    return createRateLimitResponse(rateLimitResult);
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    // Verify admin status
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Authorization required");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData } = await supabaseClient.auth.getUser(token);
    const user = userData.user;

    if (!user) {
      throw new Error("User not authenticated");
    }

    // Check if user is admin using service role
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { data: roleData } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .single();

    if (!roleData) {
      throw new Error("Admin access required");
    }

    const { orderId, status, trackingNumber, shippingLabelUrl, notes }: UpdateRequest = await req.json();

    if (!orderId || !status) {
      throw new Error("Order ID and status are required");
    }

    // Get current order
    const { data: currentOrder } = await supabaseAdmin
      .from("purchase_orders")
      .select("*")
      .eq("id", orderId)
      .single();

    if (!currentOrder) {
      throw new Error("Order not found");
    }

    // Update order
    const updateData: Record<string, unknown> = { status };
    if (trackingNumber) updateData.tracking_number = trackingNumber;
    if (shippingLabelUrl) updateData.shipping_label_url = shippingLabelUrl;
    if (notes) updateData.notes = notes;

    const { data: order, error: updateError } = await supabaseAdmin
      .from("purchase_orders")
      .update(updateData)
      .eq("id", orderId)
      .select()
      .single();

    if (updateError) {
      throw new Error(`Failed to update order: ${updateError.message}`);
    }

    console.log(`Order ${orderId} updated to status: ${status}`);

    // Send status update email if status changed
    if (currentOrder.status !== status) {
      await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-order-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
        },
        body: JSON.stringify({
          orderId: order.id,
          customerEmail: order.customer_email,
          customerName: order.customer_name,
          items: order.items,
          totalAmount: order.total_amount,
          shippingAddress: order.shipping_address,
          type: "status_update",
          newStatus: status,
          trackingNumber: order.tracking_number,
        }),
      }).catch(err => console.error("Failed to send status update email:", err));
    }

    return new Response(JSON.stringify({ success: true, order }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: unknown) {
    console.error("Update order error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
