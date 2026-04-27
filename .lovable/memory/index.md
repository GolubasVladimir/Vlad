# Memory: index.md
Updated: now

# Project Memory

## Core
Moldova market: Fully localized in Romanian. Fixed currency: Moldovan Leu (MDL), use `ro-MD` locale formatting everywhere.
Stack: React, TypeScript, Tailwind, Framer Motion. Supabase backend (RLS, Edge Functions). Stripe for MDL payments/payouts.
Strict Image Policy: Never publish catalog products without representative, high-quality images.
Buyback restrictions: Accept only recent models like Apple (iPhone 13+), Samsung (Galaxy S10+), Google, Xiaomi, Huawei.
Sell Flow UI: Require exactly 9-digit phone number (strip non-numeric) and at least 1 device photo.
Admin Setup: Roles assigned via manual SQL entry to `user_roles` table, checked with `has_role()` function.

## Memories
- [Design System](mem://style/design-system) — Fresh teal and green color palette, gradients, soft shadows
- [Hero Visuals](mem://style/hero-visuals) — Hero section promotional banner
- [RBAC System](mem://auth/rbac-system) — Admin and user roles setup
- [User Settings](mem://features/user-settings) — Profile and payout preference management
- [Condition Verification Photos](mem://features/condition-verification-photos) — Photo requirements and storage for sell flow
- [Shopping Cart](mem://features/shopping-cart) — Persistent cart with React Context and localStorage
- [Stripe Implementation](mem://tech/stripe-implementation) — Checkout, payouts, and supported regions
- [Order History Dashboard](mem://features/order-history-dashboard) — User dashboard layout for sell and purchase orders
- [Admin Dashboard](mem://features/admin-dashboard) — UI and capabilities for platform management
- [Product Catalog System](mem://features/product-catalog-system) — Categories, multi-criteria filtering, and image policy
- [Security Implementation](mem://tech/security-implementation) — Security measures across edge functions and storage
- [Admin Data Query Logic](mem://tech/admin-data-query-logic) — Workaround for fetching sell_orders and payout_info
- [Sell Flow Submission Requirements](mem://features/sell-flow-submission-requirements) — Required fields for device buyback submission
- [Device Buyback Policy](mem://constraints/device-buyback-policy) — Accepted device models for buyback
- [Currency and Image Policy](mem://constraints/currency-and-image-policy) — MDL currency formatting and product image constraints
- [Pricing Strategy](mem://business/pricing-strategy) — Formula for device buyback pricing
- [Product Color System](mem://features/product-color-system) — Standardized device colors for catalog and sell flow
- [Live Chat](mem://features/live-chat) — Tawk.to live chat integration
- [Navigation Logic](mem://tech/navigation-logic) — Anchor link cross-page navigation
- [Notifications](mem://features/notifications) — Automated email system for buyback and purchase orders
- [Model Specs System](mem://features/model-specs-system) — Per-model storage/color filtering across sell flow, admin product form, and variants manager
- [Battery Upgrade Option](mem://features/battery-upgrade-option) — Optional "Baterie nouă" add-on for smartphones with tiered pricing
- [Auto-import Color Images](mem://features/auto-import-color-images) — Scrape retail product URLs via Firecrawl to auto-fill per-color galleries
