---
name: battery-upgrade-option
description: Optional "Baterie nouă" upgrade for smartphones in product detail + cart
type: feature
---
Smartphones in catalog offer a "Baterie" selector (Standard / Baterie nouă) below the Stare selector on `ProductDetail`.

- Logic in `src/data/batteryOptions.ts`:
  - `BATTERY_OPTIONS` (standard, new) with Romanian labels & descriptions
  - `getNewBatteryFee(basePrice)`: <7000 → +500 MDL, 7000-13000 → +800 MDL, >13000 → +1500 MDL
  - `supportsBatteryOption(category)`: true only when category contains "smartphone"/"telefon"
- Cart: `CartItem` carries `batteryOption` + `batteryFee`. `cartLineKey` includes battery so a "new battery" line is separate from "standard". `lineUnitPrice(item)` = `product.price + batteryFee`. Standard battery does NOT change cart key (back-compat with existing carts).
- Checkout edge function (`create-checkout`) re-validates: only smartphones get the fee, recomputed server-side from DB variant price. Battery upgrade is added as a separate Stripe line item ("Baterie nouă - <product>"). Persisted on `purchase_orders.items[]` as `battery_option` + `battery_fee`.
