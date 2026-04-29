import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { checkRateLimit, getClientIdentifier, createRateLimitResponse } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rate limit: 5 requests per minute per IP
const RATE_LIMIT_CONFIG = {
  maxRequests: 5,
  windowMs: 60 * 1000, // 1 minute
};

interface CartItem {
  product: {
    id: string;
    name: string;
    price: number;
    image_url?: string;
    brand: string;
    category?: string;
    condition?: string;
    storage?: string;
    color?: string;
  };
  quantity: number;
  variant_id?: string;
  battery_option?: 'standard' | 'new';
  battery_fee?: number;
}

// Server-side battery fee calculation (must match src/data/batteryOptions.ts)
function getNewBatteryFee(basePrice: number): number {
  if (basePrice < 7000) return 500;
  if (basePrice <= 13000) return 800;
  return 1500;
}
function supportsBatteryOption(category?: string | null): boolean {
  if (!category) return false;
  const c = category.toLowerCase();
  return c.includes('smartphone') || c.includes('telefon');
}

// Storage price modifiers — MUST match src/data/devices.ts storageOptions
const STORAGE_MODIFIERS: Record<string, number> = {
  '64gb': 0.85,
  '128gb': 1.0,
  '256gb': 1.15,
  '512gb': 1.3,
  '1tb': 1.5,
  '2tb': 1.7,
};
function getStorageModifier(label?: string | null): number {
  if (!label) return 1;
  const key = label.toLowerCase().replace(/\s+/g, '');
  return STORAGE_MODIFIERS[key] ?? 1;
}

interface CheckoutRequest {
  items: CartItem[];
  customerEmail?: string;
  loyaltyDiscountPercent?: number;
  shippingAddress?: {
    name: string;
    address: string;
    city: string;
    state: string;
    zip: string;
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Apply rate limiting
  const clientId = getClientIdentifier(req, "checkout");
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

    const { items, customerEmail, shippingAddress, loyaltyDiscountPercent }: CheckoutRequest = await req.json();

    if (!items || items.length === 0) {
      throw new Error("No items in cart");
    }

    // Server-side price validation: re-fetch variant prices from DB for any item with a variant_id
    const supabaseAdmin0 = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );
    for (const it of items) {
      const variantId = (it as CartItem).variant_id;
      if (variantId) {
        const { data: v } = await supabaseAdmin0
          .from('product_variants')
          .select('price, condition, storage, color, is_active, product_id')
          .eq('id', variantId)
          .single();
        if (!v || !v.is_active) throw new Error('Variantă invalidă');
        if (v.product_id !== it.product.id) throw new Error('Variantă nu aparține produsului');

        // Variant prices in DB are stored for the product's MINIMUM available
        // storage. Scale up proportionally when buyer chose a larger memory
        // option — must match the calculation in src/pages/ProductDetail.tsx.
        const { data: allVariants } = await supabaseAdmin0
          .from('product_variants')
          .select('storage')
          .eq('product_id', it.product.id)
          .eq('is_active', true);
        const storages = (allVariants ?? [])
          .map((row) => row.storage)
          .filter((s): s is string => !!s);
        const minMod = storages.length > 0
          ? Math.min(...storages.map((s) => getStorageModifier(s)))
          : 1;
        const selMod = getStorageModifier(v.storage);
        const scale = minMod > 0 ? selMod / minMod : 1;
        const scaledPrice = Math.round(Number(v.price) * scale);

        it.product.price = scaledPrice;
        it.product.condition = v.condition;
        it.product.storage = v.storage || undefined;
        it.product.color = v.color || undefined;
      }
    }

    // Server-side battery fee validation: only smartphones, recompute fee from base price
    for (const it of items) {
      const opt = it.battery_option ?? 'standard';
      if (opt === 'new' && supportsBatteryOption(it.product.category)) {
        it.battery_fee = getNewBatteryFee(Number(it.product.price));
      } else {
        it.battery_option = 'standard';
        it.battery_fee = 0;
      }
    }

    // Get user if authenticated
    let user = null;
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      const { data } = await supabaseClient.auth.getUser(token);
      user = data.user;
    }

    const email = user?.email || customerEmail;
    if (!email) {
      throw new Error("Email is required for checkout");
    }

    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Check if customer exists
    const customers = await stripe.customers.list({ email, limit: 1 });
    let customerId: string | undefined;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
    }

    // Create line items for Stripe (MDL currency).
    // Battery upgrade is added as a separate line so the buyer sees it itemized.
    const lineItems: Array<{
      price_data: {
        currency: string;
        product_data: { name: string; description?: string; images?: string[] };
        unit_amount: number;
      };
      quantity: number;
    }> = [];
    for (const item of items) {
      lineItems.push({
        price_data: {
          currency: "mdl",
          product_data: {
            name: item.product.name,
            description: item.product.brand,
            images: item.product.image_url ? [item.product.image_url] : [],
          },
          unit_amount: Math.round(item.product.price * 100),
        },
        quantity: item.quantity,
      });
      if ((item.battery_fee ?? 0) > 0) {
        lineItems.push({
          price_data: {
            currency: "mdl",
            product_data: {
              name: `Baterie nouă - ${item.product.name}`,
              description: 'Capacitate baterie 100%',
            },
            unit_amount: Math.round((item.battery_fee ?? 0) * 100),
          },
          quantity: item.quantity,
        });
      }
    }

    // Calculate total
    const totalAmount = items.reduce(
      (sum, item) => sum + (item.product.price + (item.battery_fee ?? 0)) * item.quantity,
      0
    );

    // Validate & apply loyalty discount (server-side guard)
    let appliedDiscount = 0;
    let stripeDiscounts: Array<{ coupon: string }> | undefined;
    if (user && loyaltyDiscountPercent && loyaltyDiscountPercent > 0) {
      // Re-verify discount server-side using DB function (anti-tamper)
      const { data: loyaltyData } = await supabaseClient.rpc('get_loyalty_stats', { _user_id: user.id });
      const verifiedRow = Array.isArray(loyaltyData) ? loyaltyData[0] : loyaltyData;
      const verifiedPct = verifiedRow?.discount_percent ?? 0;
      appliedDiscount = Math.min(loyaltyDiscountPercent, verifiedPct, 15);
      if (appliedDiscount > 0) {
        const coupon = await stripe.coupons.create({
          percent_off: appliedDiscount,
          duration: 'once',
          name: `Loialitate ${appliedDiscount}%`,
        });
        stripeDiscounts = [{ coupon: coupon.id }];
      }
    }

    const finalAmount = totalAmount * (1 - appliedDiscount / 100);

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : email,
      line_items: lineItems,
      mode: "payment",
      discounts: stripeDiscounts,
      shipping_address_collection: {
        allowed_countries: ["MD", "RO", "UA"],
      },
      phone_number_collection: {
        enabled: true,
      },
      success_url: `${req.headers.get("origin")}/checkout-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get("origin")}/products`,
      metadata: {
        user_id: user?.id || "",
        customer_email: email,
        loyalty_discount_percent: String(appliedDiscount),
        items_json: JSON.stringify(items.map(i => ({ 
          product_id: i.product.id, 
          name: i.product.name,
          price: i.product.price,
          quantity: i.quantity 
        }))),
      },
    });

    // Create pending order in database
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    await supabaseAdmin.from("purchase_orders").insert({
      user_id: user?.id || null,
      customer_email: email,
      customer_name: shippingAddress?.name || null,
      items: items.map(i => ({
        product_id: i.product.id,
        variant_id: i.variant_id || null,
        name: i.product.name,
        brand: i.product.brand,
        category: i.product.category,
        condition: i.product.condition,
        storage: i.product.storage,
        color: i.product.color,
        price: i.product.price,
        quantity: i.quantity,
        image_url: i.product.image_url,
        battery_option: i.battery_option ?? 'standard',
        battery_fee: i.battery_fee ?? 0,
      })),
      total_amount: finalAmount,
      status: "pending",
      stripe_session_id: session.id,
      shipping_address: shippingAddress || null,
      notes: appliedDiscount > 0 ? `Discount loialitate ${appliedDiscount}% aplicat (original: ${totalAmount.toFixed(2)} MDL)` : null,
    });

    console.log("Checkout session created:", session.id);

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: unknown) {
    console.error("Checkout error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
