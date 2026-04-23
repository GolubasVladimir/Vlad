---
name: auto-import-color-images
description: Auto-import product images per color from retail URLs (eMAG/Altex/etc.) via Firecrawl
type: feature
---
Admin can paste a product URL in `ColorImagesManager` to auto-import images for the selected color.

- Edge function: `supabase/functions/import-color-images/index.ts` — admin-only (validates JWT + `user_roles`).
- Flow: Firecrawl `/v2/scrape` with `formats:['html']`, `waitFor:2500` → regex extract `<img>`/srcset/og:image → filter junk (icons/logos/tracking) → dedupe by stripped size suffix → rank (large/zoom/product > thumb) → download top candidates (≥8KB, image/* content-type) → upload to `product-images` bucket under `imported/{productId}/{color-slug}/` → return public URLs.
- Client (`ColorImagesManager.tsx`) calls `supabase.functions.invoke('import-color-images', { body: { url, productId, color } })`, appends returned URLs to existing `product_color_images` group via `useUpsertProductColorImages`.
- Cap: max 8 images per import. Required secrets: `FIRECRAWL_API_KEY` (Firecrawl connector linked).
