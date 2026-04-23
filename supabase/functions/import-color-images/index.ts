// Edge function: scrape a product page (eMAG/Altex/Darwin/Amazon/etc.),
// extract product images, download them, upload to product-images bucket,
// and return the public URLs for a given product+color.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

const FIRECRAWL_V2 = 'https://api.firecrawl.dev/v2';
const BUCKET = 'product-images';
const MAX_IMAGES = 12;
const MIN_BYTES = 3 * 1024; // skip tiny icons (<3KB)

function extractImageUrls(html: string, baseUrl: string): string[] {
  const urls = new Set<string>();
  const base = new URL(baseUrl);

  // <img src="..."> and srcset
  const imgRe = /<img\b[^>]*?(?:src|data-src|data-zoom-image|data-large-image|data-original)=["']([^"']+)["'][^>]*>/gi;
  let m: RegExpExecArray | null;
  while ((m = imgRe.exec(html)) !== null) {
    try {
      const u = new URL(m[1], base).toString();
      urls.add(u);
    } catch (_) {/*ignore*/}
  }

  // srcset
  const srcsetRe = /srcset=["']([^"']+)["']/gi;
  while ((m = srcsetRe.exec(html)) !== null) {
    const parts = m[1].split(',');
    for (const p of parts) {
      const u = p.trim().split(/\s+/)[0];
      if (!u) continue;
      try {
        urls.add(new URL(u, base).toString());
      } catch (_) {/*ignore*/}
    }
  }

  // og:image / twitter:image meta
  const metaRe = /<meta[^>]+(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image)["'][^>]+content=["']([^"']+)["']/gi;
  while ((m = metaRe.exec(html)) !== null) {
    try {
      urls.add(new URL(m[1], base).toString());
    } catch (_) {/*ignore*/}
  }

  return Array.from(urls);
}

function looksLikeProductImage(url: string): boolean {
  const u = url.toLowerCase();
  if (!/\.(jpe?g|png|webp|avif)(\?|$)/.test(u)) {
    // some CDNs serve images without extension; allow if path mentions images/products
    if (!/(image|images|product|media|photo|gallery|cdn)/i.test(u)) return false;
  }
  // skip obvious junk
  const junk = [
    'sprite', 'icon', 'logo', 'badge', 'flag', 'placeholder', 'avatar',
    'arrow', 'star', 'rating', 'banner', 'pixel', 'tracking', 'analytics',
    'facebook', 'instagram', 'twitter', 'youtube', 'tiktok', 'whatsapp',
    'qr-code', 'qrcode', 'visa', 'mastercard', 'paypal', 'stripe',
    'plus.svg', 'minus.svg', 'close.svg', 'menu.svg', 'search.svg',
    'cart.svg', 'wishlist', 'compare', 'share',
  ];
  if (junk.some((k) => u.includes(k))) return false;
  return true;
}

function rankImage(url: string): number {
  // Higher is better. Prefer images that look like big product photos.
  let score = 0;
  if (/large|big|zoom|original|full|hd|2000|1500|1200|1000|800/i.test(url)) score += 10;
  if (/product|gallery|main/i.test(url)) score += 5;
  if (/\.webp(\?|$)/i.test(url)) score += 2;
  if (/thumb|small|mini|tiny|150|100|80|50/i.test(url)) score -= 8;
  return score;
}

async function scrapeWithFirecrawl(url: string, apiKey: string): Promise<string> {
  const res = await fetch(`${FIRECRAWL_V2}/scrape`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      url,
      formats: ['html'],
      onlyMainContent: false,
      waitFor: 2500,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      `Firecrawl error [${res.status}]: ${data?.error || JSON.stringify(data)}`,
    );
  }
  // v2 may return { data: { html } } or { html } directly
  const html: string | undefined = data?.data?.html ?? data?.html;
  if (!html) throw new Error('Firecrawl nu a returnat HTML pentru această pagină.');
  return html;
}

async function downloadAndUpload(
  imgUrl: string,
  refererUrl: string,
  supabase: ReturnType<typeof createClient>,
  pathPrefix: string,
  index: number,
): Promise<string | null> {
  try {
    const refOrigin = new URL(refererUrl).origin;
    const r = await fetch(imgUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        'Accept': 'image/avif,image/webp,image/png,image/jpeg,*/*',
        'Accept-Language': 'ro-RO,ro;q=0.9,en;q=0.8',
        'Referer': refererUrl,
        'Origin': refOrigin,
      },
      redirect: 'follow',
    });
    if (!r.ok) {
      console.log(`[skip ${r.status}] ${imgUrl}`);
      return null;
    }
    const ct = r.headers.get('content-type') || '';
    const buf = new Uint8Array(await r.arrayBuffer());
    // Some CDNs return application/octet-stream — fall back to extension/magic check.
    const isImage = ct.startsWith('image/')
      || /\.(jpe?g|png|webp|avif)(\?|$)/i.test(imgUrl)
      || (buf[0] === 0xff && buf[1] === 0xd8) // JPEG
      || (buf[0] === 0x89 && buf[1] === 0x50) // PNG
      || (buf[0] === 0x52 && buf[1] === 0x49); // RIFF/WEBP
    if (!isImage) {
      console.log(`[skip non-image ct=${ct}] ${imgUrl}`);
      return null;
    }
    if (buf.byteLength < MIN_BYTES) {
      console.log(`[skip small ${buf.byteLength}B] ${imgUrl}`);
      return null;
    }

    const ext = ct.includes('webp') || /\.webp/i.test(imgUrl) ? 'webp'
      : ct.includes('png') || /\.png/i.test(imgUrl) ? 'png'
      : ct.includes('avif') || /\.avif/i.test(imgUrl) ? 'avif'
      : 'jpg';
    const contentType = ct.startsWith('image/') ? ct : `image/${ext === 'jpg' ? 'jpeg' : ext}`;
    const filename = `${pathPrefix}/${Date.now()}-${index}.${ext}`;
    const { error } = await supabase.storage.from(BUCKET).upload(filename, buf, {
      contentType,
      cacheControl: '3600',
      upsert: false,
    });
    if (error) {
      console.error('upload error', error);
      return null;
    }
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(filename);
    console.log(`[ok ${buf.byteLength}B] ${imgUrl}`);
    return data.publicUrl;
  } catch (e) {
    console.error('download/upload failed', imgUrl, e);
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const FIRECRAWL_API_KEY = Deno.env.get('FIRECRAWL_API_KEY');
    if (!FIRECRAWL_API_KEY) throw new Error('FIRECRAWL_API_KEY nu este configurat');

    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;

    // Auth check + admin role
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: roleData } = await admin
      .from('user_roles')
      .select('role')
      .eq('user_id', userData.user.id)
      .eq('role', 'admin')
      .maybeSingle();
    if (!roleData) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json().catch(() => ({}));
    const url: string = body.url;
    const productId: string = body.productId;
    const color: string = body.color;

    if (!url || !productId || !color) {
      return new Response(
        JSON.stringify({ error: 'url, productId și color sunt obligatorii' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }
    try { new URL(url); } catch {
      return new Response(JSON.stringify({ error: 'URL invalid' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Scraping', url, 'for product', productId, 'color', color);

    const html = await scrapeWithFirecrawl(url, FIRECRAWL_API_KEY);
    let candidates = extractImageUrls(html, url)
      .filter(looksLikeProductImage);

    // dedupe by stripping common size suffixes (e.g. _200x200)
    const seen = new Map<string, string>();
    for (const u of candidates) {
      const key = u.replace(/[_-]?\d{2,4}x\d{2,4}/gi, '').replace(/\?.*$/, '');
      if (!seen.has(key)) seen.set(key, u);
    }
    candidates = Array.from(seen.values());

    // sort by rank desc, take top N
    candidates.sort((a, b) => rankImage(b) - rankImage(a));
    const picks = candidates.slice(0, MAX_IMAGES * 2); // download more, some will fail

    console.log(`Found ${candidates.length} candidates, trying ${picks.length}`);

    const pathPrefix = `imported/${productId}/${color.toLowerCase().replace(/\s+/g, '-')}`;
    const uploaded: string[] = [];
    let i = 0;
    for (const c of picks) {
      if (uploaded.length >= MAX_IMAGES) break;
      const publicUrl = await downloadAndUpload(c, url, admin, pathPrefix, i++);
      if (publicUrl) uploaded.push(publicUrl);
    }

    if (uploaded.length === 0) {
      return new Response(
        JSON.stringify({
          error: 'Nu am putut extrage imagini valide de pe această pagină. Încearcă alt link.',
        }),
        { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    return new Response(
      JSON.stringify({ success: true, images: uploaded, count: uploaded.length }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('import-color-images error:', message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
