/**
 * Per-model technical specifications shown on the product detail page.
 *
 * Lookup strategy:
 *  1. Try exact match on a normalized model key (lowercase, no spaces).
 *  2. Fall back to brand+category defaults (so even unknown models show something useful).
 *
 * Keep entries factual and short. iPhones include a battery health note
 * because second-hand units typically range 80–100%.
 */
export interface ModelSpec {
  label: string;
  value: string;
}

export interface ModelDescription {
  /** Optional intro paragraph */
  summary?: string;
  /** Spec rows shown as a table */
  specs: ModelSpec[];
  /** Optional notes (e.g. battery health for iPhones) */
  notes?: string[];
}

const norm = (s: string) =>
  s.toLowerCase().replace(/[\s\-_/]+/g, '').replace(/[^a-z0-9]/g, '');

/* ------------------------------------------------------------------ */
/* iPhone                                                              */
/* ------------------------------------------------------------------ */
const IPHONE_BATTERY_NOTE =
  'Sănătatea bateriei pentru modelele second-hand poate varia între 80% și 100%. Procentul exact al fiecărei unități este verificat și disponibil la cerere.';

const IPHONE_SPECS: Record<string, ModelDescription> = {
  iphone17promax: {
    summary: 'Cel mai puternic iPhone — chipset A19 Pro, ecran ProMotion 6.9" și sistem foto Pro de nouă generație.',
    specs: [
      { label: 'Ecran', value: '6.9" Super Retina XDR OLED, ProMotion 120Hz' },
      { label: 'Procesor', value: 'Apple A19 Pro' },
      { label: 'Cameră principală', value: 'Triplă 48MP + 48MP ultra-wide + 12MP teleobiectiv 5x' },
      { label: 'Cameră frontală', value: '12MP TrueDepth' },
      { label: 'Baterie', value: 'Până la 33h video' },
      { label: 'Conectivitate', value: '5G, Wi-Fi 7, USB-C, Thunderbolt' },
      { label: 'Sistem de operare', value: 'iOS 18' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone17pro: {
    summary: 'Performanță Pro într-un format compact: A19 Pro, ProMotion și sistem foto avansat.',
    specs: [
      { label: 'Ecran', value: '6.3" Super Retina XDR OLED, ProMotion 120Hz' },
      { label: 'Procesor', value: 'Apple A19 Pro' },
      { label: 'Cameră principală', value: 'Triplă 48MP + 48MP ultra-wide + 12MP teleobiectiv' },
      { label: 'Cameră frontală', value: '12MP TrueDepth' },
      { label: 'Baterie', value: 'Până la 27h video' },
      { label: 'Conectivitate', value: '5G, Wi-Fi 7, USB-C' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone17: {
    summary: 'Modelul standard cu chipset A19 și ecran OLED de 6.1".',
    specs: [
      { label: 'Ecran', value: '6.1" Super Retina XDR OLED' },
      { label: 'Procesor', value: 'Apple A19' },
      { label: 'Cameră principală', value: 'Duală 48MP + 12MP ultra-wide' },
      { label: 'Cameră frontală', value: '12MP TrueDepth' },
      { label: 'Conectivitate', value: '5G, Wi-Fi 6E, USB-C' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone17air: {
    summary: 'Cel mai subțire iPhone — design ultra-slim cu chipset A19 și ecran OLED.',
    specs: [
      { label: 'Ecran', value: '6.6" Super Retina XDR OLED, ProMotion 120Hz' },
      { label: 'Procesor', value: 'Apple A19' },
      { label: 'Cameră principală', value: '48MP Fusion' },
      { label: 'Cameră frontală', value: '12MP TrueDepth' },
      { label: 'Conectivitate', value: '5G, Wi-Fi 7, USB-C' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone16plus: {
    summary: 'iPhone 16 cu ecran mare de 6.7" și autonomie extinsă.',
    specs: [
      { label: 'Ecran', value: '6.7" Super Retina XDR OLED' },
      { label: 'Procesor', value: 'Apple A18' },
      { label: 'Cameră principală', value: 'Duală 48MP Fusion + 12MP ultra-wide' },
      { label: 'Conectivitate', value: '5G, Wi-Fi 7, USB-C' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone16e: {
    summary: 'Versiunea accesibilă a iPhone 16 cu chipset A18 și Apple Intelligence.',
    specs: [
      { label: 'Ecran', value: '6.1" Super Retina XDR OLED' },
      { label: 'Procesor', value: 'Apple A18' },
      { label: 'Cameră principală', value: '48MP Fusion' },
      { label: 'Conectivitate', value: '5G, Wi-Fi 6, USB-C' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone15plus: {
    summary: 'iPhone 15 cu ecran de 6.7" și USB-C.',
    specs: [
      { label: 'Ecran', value: '6.7" Super Retina XDR OLED, Dynamic Island' },
      { label: 'Procesor', value: 'Apple A16 Bionic' },
      { label: 'Cameră principală', value: 'Duală 48MP + 12MP ultra-wide' },
      { label: 'Conectivitate', value: '5G, USB-C' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone14plus: {
    summary: 'iPhone 14 cu ecran de 6.7" și autonomie generoasă.',
    specs: [
      { label: 'Ecran', value: '6.7" Super Retina XDR OLED' },
      { label: 'Procesor', value: 'Apple A15 Bionic' },
      { label: 'Cameră principală', value: 'Duală 12MP + 12MP ultra-wide' },
      { label: 'Conectivitate', value: '5G, Lightning' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone13mini: {
    summary: 'Format compact de 5.4" cu performanță A15 Bionic.',
    specs: [
      { label: 'Ecran', value: '5.4" Super Retina XDR OLED' },
      { label: 'Procesor', value: 'Apple A15 Bionic' },
      { label: 'Cameră principală', value: 'Duală 12MP + 12MP ultra-wide' },
      { label: 'Conectivitate', value: '5G, Lightning' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone16promax: {
    summary: 'Flagship Apple cu chipset A18 Pro, Camera Control și Apple Intelligence.',
    specs: [
      { label: 'Ecran', value: '6.9" Super Retina XDR OLED, ProMotion 120Hz' },
      { label: 'Procesor', value: 'Apple A18 Pro' },
      { label: 'Cameră principală', value: 'Triplă 48MP Fusion + 48MP ultra-wide + 12MP teleobiectiv 5x' },
      { label: 'Cameră frontală', value: '12MP TrueDepth' },
      { label: 'Baterie', value: 'Până la 33h video' },
      { label: 'Conectivitate', value: '5G, Wi-Fi 7, USB-C 3' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone16pro: {
    specs: [
      { label: 'Ecran', value: '6.3" Super Retina XDR OLED, ProMotion 120Hz' },
      { label: 'Procesor', value: 'Apple A18 Pro' },
      { label: 'Cameră principală', value: 'Triplă 48MP + 48MP ultra-wide + 12MP teleobiectiv' },
      { label: 'Cameră frontală', value: '12MP TrueDepth' },
      { label: 'Conectivitate', value: '5G, Wi-Fi 7, USB-C 3' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone16: {
    specs: [
      { label: 'Ecran', value: '6.1" Super Retina XDR OLED' },
      { label: 'Procesor', value: 'Apple A18' },
      { label: 'Cameră principală', value: 'Duală 48MP Fusion + 12MP ultra-wide' },
      { label: 'Conectivitate', value: '5G, Wi-Fi 7, USB-C' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone15promax: {
    specs: [
      { label: 'Ecran', value: '6.7" Super Retina XDR OLED, ProMotion 120Hz' },
      { label: 'Procesor', value: 'Apple A17 Pro' },
      { label: 'Cameră principală', value: 'Triplă 48MP + 12MP ultra-wide + 12MP teleobiectiv 5x' },
      { label: 'Material', value: 'Titanium' },
      { label: 'Conectivitate', value: '5G, USB-C (USB 3)' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone15pro: {
    specs: [
      { label: 'Ecran', value: '6.1" Super Retina XDR OLED, ProMotion 120Hz' },
      { label: 'Procesor', value: 'Apple A17 Pro' },
      { label: 'Cameră principală', value: 'Triplă 48MP + 12MP ultra-wide + 12MP teleobiectiv 3x' },
      { label: 'Material', value: 'Titanium' },
      { label: 'Conectivitate', value: '5G, USB-C (USB 3)' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone15: {
    specs: [
      { label: 'Ecran', value: '6.1" Super Retina XDR OLED' },
      { label: 'Procesor', value: 'Apple A16 Bionic' },
      { label: 'Cameră principală', value: 'Duală 48MP + 12MP ultra-wide' },
      { label: 'Conectivitate', value: '5G, USB-C' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone14promax: {
    specs: [
      { label: 'Ecran', value: '6.7" Super Retina XDR OLED, ProMotion 120Hz, Dynamic Island' },
      { label: 'Procesor', value: 'Apple A16 Bionic' },
      { label: 'Cameră principală', value: 'Triplă 48MP + 12MP ultra-wide + 12MP teleobiectiv 3x' },
      { label: 'Conectivitate', value: '5G, Lightning' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone14pro: {
    specs: [
      { label: 'Ecran', value: '6.1" Super Retina XDR OLED, ProMotion 120Hz, Dynamic Island' },
      { label: 'Procesor', value: 'Apple A16 Bionic' },
      { label: 'Cameră principală', value: 'Triplă 48MP + 12MP ultra-wide + 12MP teleobiectiv' },
      { label: 'Conectivitate', value: '5G, Lightning' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone14: {
    specs: [
      { label: 'Ecran', value: '6.1" Super Retina XDR OLED' },
      { label: 'Procesor', value: 'Apple A15 Bionic' },
      { label: 'Cameră principală', value: 'Duală 12MP + 12MP ultra-wide' },
      { label: 'Conectivitate', value: '5G, Lightning' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone13promax: {
    specs: [
      { label: 'Ecran', value: '6.7" Super Retina XDR OLED, ProMotion 120Hz' },
      { label: 'Procesor', value: 'Apple A15 Bionic' },
      { label: 'Cameră principală', value: 'Triplă 12MP + 12MP ultra-wide + 12MP teleobiectiv' },
      { label: 'Conectivitate', value: '5G, Lightning' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone13pro: {
    specs: [
      { label: 'Ecran', value: '6.1" Super Retina XDR OLED, ProMotion 120Hz' },
      { label: 'Procesor', value: 'Apple A15 Bionic' },
      { label: 'Cameră principală', value: 'Triplă 12MP + 12MP ultra-wide + 12MP teleobiectiv' },
      { label: 'Conectivitate', value: '5G, Lightning' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  iphone13: {
    specs: [
      { label: 'Ecran', value: '6.1" Super Retina XDR OLED' },
      { label: 'Procesor', value: 'Apple A15 Bionic' },
      { label: 'Cameră principală', value: 'Duală 12MP + 12MP ultra-wide' },
      { label: 'Conectivitate', value: '5G, Lightning' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
};

/* ------------------------------------------------------------------ */
/* Samsung Galaxy                                                      */
/* ------------------------------------------------------------------ */
const SAMSUNG_SPECS: Record<string, ModelDescription> = {
  galaxys25ultra: {
    summary: 'Flagship Samsung 2025 cu S Pen integrat, Snapdragon 8 Elite și sistem foto cu zoom 100x.',
    specs: [
      { label: 'Ecran', value: '6.9" Dynamic AMOLED 2X, 120Hz, QHD+' },
      { label: 'Procesor', value: 'Snapdragon 8 Elite for Galaxy' },
      { label: 'Cameră principală', value: '200MP + 50MP ultra-wide + 50MP tele 5x + 10MP tele 3x' },
      { label: 'RAM', value: '12 GB' },
      { label: 'Baterie', value: '5000 mAh, încărcare 45W' },
    ],
  },
  galaxys24ultra: {
    specs: [
      { label: 'Ecran', value: '6.8" Dynamic AMOLED 2X, 120Hz, QHD+' },
      { label: 'Procesor', value: 'Snapdragon 8 Gen 3 for Galaxy' },
      { label: 'Cameră principală', value: '200MP + 12MP ultra-wide + 50MP tele 5x + 10MP tele 3x' },
      { label: 'Baterie', value: '5000 mAh, încărcare 45W' },
    ],
  },
  galaxys24: {
    specs: [
      { label: 'Ecran', value: '6.2" Dynamic AMOLED 2X, 120Hz' },
      { label: 'Procesor', value: 'Snapdragon 8 Gen 3 / Exynos 2400' },
      { label: 'Cameră principală', value: '50MP + 12MP ultra-wide + 10MP tele 3x' },
      { label: 'Baterie', value: '4000 mAh, încărcare 25W' },
    ],
  },
  galaxys23ultra: {
    specs: [
      { label: 'Ecran', value: '6.8" Dynamic AMOLED 2X, 120Hz, QHD+' },
      { label: 'Procesor', value: 'Snapdragon 8 Gen 2 for Galaxy' },
      { label: 'Cameră principală', value: '200MP + 12MP ultra-wide + 10MP tele 10x + 10MP tele 3x' },
      { label: 'Baterie', value: '5000 mAh' },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Lookup table & fallbacks                                            */
/* ------------------------------------------------------------------ */
const ALL_SPECS: Record<string, ModelDescription> = {
  ...IPHONE_SPECS,
  ...SAMSUNG_SPECS,
};

const FALLBACKS: Record<string, ModelDescription> = {
  'apple-smartphones': {
    summary: 'Smartphone Apple iPhone cu ecosistem iOS, integrare cu Apple Watch, AirPods și iCloud.',
    specs: [
      { label: 'Sistem de operare', value: 'iOS' },
      { label: 'Conectivitate', value: '5G / 4G LTE, Wi-Fi, Bluetooth' },
      { label: 'Securitate', value: 'Face ID sau Touch ID' },
    ],
    notes: [IPHONE_BATTERY_NOTE],
  },
  'samsung-smartphones': {
    summary: 'Smartphone Samsung Galaxy cu ecran AMOLED și suport pentru actualizări Android pe termen lung.',
    specs: [
      { label: 'Sistem de operare', value: 'Android cu One UI' },
      { label: 'Ecran', value: 'Dynamic AMOLED' },
      { label: 'Conectivitate', value: '5G / 4G LTE, Wi-Fi 6, Bluetooth' },
    ],
  },
  smartphones: {
    specs: [
      { label: 'Conectivitate', value: '4G LTE / 5G, Wi-Fi, Bluetooth' },
      { label: 'Ecran', value: 'OLED / AMOLED' },
    ],
  },
  tablets: {
    specs: [
      { label: 'Conectivitate', value: 'Wi-Fi (opțional 5G)' },
      { label: 'Ecran', value: 'Touchscreen de înaltă rezoluție' },
    ],
  },
  laptops: {
    specs: [
      { label: 'Conectivitate', value: 'Wi-Fi 6, Bluetooth, USB-C' },
    ],
  },
  smartwatches: {
    specs: [
      { label: 'Conectivitate', value: 'Bluetooth, Wi-Fi (modele select)' },
    ],
  },
};

export const getModelDescription = (
  productName: string,
  brand?: string,
  category?: string
): ModelDescription | null => {
  const key = norm(productName);

  // 1. Exact match
  if (ALL_SPECS[key]) return ALL_SPECS[key];

  // 2. Try partial match (model name contained in key)
  for (const k of Object.keys(ALL_SPECS)) {
    if (key.includes(k) || k.includes(key)) return ALL_SPECS[k];
  }

  // 3. Brand + category fallback
  if (brand && category) {
    const fb = FALLBACKS[`${norm(brand)}-${norm(category)}`];
    if (fb) return fb;
  }
  if (category) {
    const fb = FALLBACKS[norm(category)];
    if (fb) return fb;
  }

  return null;
};
