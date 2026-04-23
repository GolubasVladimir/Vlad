/**
 * Per-model storage and color specifications for all device categories.
 *
 * Strategy:
 *  1. `MODEL_SPECS` holds explicit overrides keyed by `model.id` (from devices.ts).
 *  2. When a model has no explicit entry we fall back to series / brand / category
 *     defaults via `getModelSpecs()` so every device still resolves to a sensible
 *     list of storage and color options.
 *  3. All option ids reference entries from `storageOptions` / `colorOptions`
 *     in `src/data/devices.ts` so the existing UI keeps working unchanged.
 */
import {
  storageOptions,
  colorOptions,
  type StorageOption,
  type ColorOption,
  type DeviceModel,
} from './devices';

/** Storage option ids defined in devices.ts */
export type StorageId = '64gb' | '128gb' | '256gb' | '512gb' | '1tb' | '2tb';
/** Color option ids defined in devices.ts */
export type ColorId =
  | 'black'
  | 'white'
  | 'silver'
  | 'gold'
  | 'rose-gold'
  | 'blue'
  | 'red'
  | 'green'
  | 'purple'
  | 'space-gray'
  | 'midnight'
  | 'starlight'
  | 'other';

export interface ModelSpec {
  storage?: StorageId[]; // omit for non-storage devices (headphones, watches, …)
  colors: ColorId[];
}

const COMMON_FALLBACK_COLORS: ColorId[] = ['black', 'white', 'silver', 'blue', 'other'];

/* ------------------------------------------------------------------ */
/* Explicit per-model overrides                                        */
/* ------------------------------------------------------------------ */
export const MODEL_SPECS: Record<string, ModelSpec> = {
  /* ============ Apple iPhone ============ */
  'iphone-17-pro-max': { storage: ['256gb', '512gb', '1tb', '2tb'], colors: ['silver', 'gold', 'space-gray', 'blue'] },
  'iphone-17-pro': { storage: ['256gb', '512gb', '1tb', '2tb'], colors: ['silver', 'gold', 'space-gray', 'blue'] },
  'iphone-17': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'white', 'blue', 'green', 'purple'] },
  'iphone-17-plus': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'white', 'blue', 'green', 'purple'] },
  'iphone-16-pro-max': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'gold', 'space-gray'] },
  'iphone-16-pro': { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['black', 'white', 'gold', 'space-gray'] },
  'iphone-16': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'white', 'blue', 'green', 'purple'] },
  'iphone-15-pro-max': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'blue', 'space-gray'] },
  'iphone-15-pro': { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['black', 'white', 'blue', 'space-gray'] },
  'iphone-15': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'blue', 'green', 'pink' as ColorId, 'purple'].filter(c => c !== 'pink') as ColorId[] },
  'iphone-15-plus': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'blue', 'green', 'purple'] },
  'iphone-14-pro-max': { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['black', 'silver', 'gold', 'purple'] },
  'iphone-14-pro': { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['black', 'silver', 'gold', 'purple'] },
  'iphone-14': { storage: ['128gb', '256gb', '512gb'], colors: ['midnight', 'starlight', 'blue', 'purple', 'red'] },
  'iphone-14-plus': { storage: ['128gb', '256gb', '512gb'], colors: ['midnight', 'starlight', 'blue', 'purple', 'red'] },
  'iphone-13-pro-max': { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['silver', 'gold', 'space-gray', 'blue', 'green'] },
  'iphone-13-pro': { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['silver', 'gold', 'space-gray', 'blue', 'green'] },
  'iphone-13': { storage: ['128gb', '256gb', '512gb'], colors: ['midnight', 'starlight', 'blue', 'red', 'green'] },
  'iphone-13-mini': { storage: ['128gb', '256gb', '512gb'], colors: ['midnight', 'starlight', 'blue', 'red', 'green'] },

  /* ============ Samsung Galaxy S / Z ============ */
  'galaxy-s25-ultra': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'silver', 'blue', 'green'] },
  'galaxy-s25-plus': { storage: ['256gb', '512gb'], colors: ['black', 'silver', 'blue'] },
  'galaxy-s25': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'silver', 'blue'] },
  'galaxy-s24-ultra': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'silver', 'purple', 'gold'] },
  'galaxy-s24-plus': { storage: ['256gb', '512gb'], colors: ['black', 'silver', 'purple'] },
  'galaxy-s24': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'silver', 'purple', 'gold'] },
  'galaxy-s24-fe': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'silver', 'blue', 'green'] },
  'galaxy-s23-ultra': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'green', 'purple', 'red'] },
  'galaxy-s23-plus': { storage: ['256gb', '512gb'], colors: ['black', 'green', 'purple'] },
  'galaxy-s23': { storage: ['128gb', '256gb'], colors: ['black', 'green', 'purple'] },
  'galaxy-s23-fe': { storage: ['128gb', '256gb'], colors: ['black', 'silver', 'purple', 'green'] },
  'galaxy-s22-ultra': { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['black', 'white', 'red', 'green'] },
  'galaxy-s22-plus': { storage: ['128gb', '256gb'], colors: ['black', 'white', 'red', 'green'] },
  'galaxy-s22': { storage: ['128gb', '256gb'], colors: ['black', 'white', 'red', 'green'] },
  'galaxy-s21-ultra': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'silver'] },
  'galaxy-s21-plus': { storage: ['128gb', '256gb'], colors: ['black', 'silver', 'purple'] },
  'galaxy-s21': { storage: ['128gb', '256gb'], colors: ['black', 'white', 'purple'] },
  'galaxy-s20-ultra': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'silver'] },
  'galaxy-s20-plus': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'silver', 'blue'] },
  'galaxy-s20': { storage: ['128gb'], colors: ['black', 'silver', 'blue'] },
  'galaxy-s10-plus': { storage: ['128gb', '512gb', '1tb'], colors: ['black', 'white', 'green'] },
  'galaxy-s10': { storage: ['128gb', '512gb'], colors: ['black', 'white', 'green'] },
  'galaxy-s10e': { storage: ['128gb', '256gb'], colors: ['black', 'white', 'blue', 'green'] },
  'galaxy-z-fold-5': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'silver', 'blue'] },
  'galaxy-z-fold-4': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'silver', 'green'] },
  'galaxy-z-flip-5': { storage: ['256gb', '512gb'], colors: ['black', 'gold', 'green', 'purple'] },
  'galaxy-z-flip-4': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'gold', 'purple', 'blue'] },

  /* ============ Google Pixel ============ */
  'pixel-10-pro': { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['black', 'white', 'blue', 'green'] },
  'pixel-10': { storage: ['128gb', '256gb'], colors: ['black', 'white', 'blue', 'green'] },
  'pixel-10a': { storage: ['128gb', '256gb'], colors: ['black', 'white', 'blue'] },
  'pixel-9-pro': { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['black', 'white', 'rose-gold', 'green'] },
  'pixel-9': { storage: ['128gb', '256gb'], colors: ['black', 'white', 'rose-gold', 'green'] },
  'pixel-8-pro': { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['black', 'white', 'blue'] },
  'pixel-8': { storage: ['128gb', '256gb'], colors: ['black', 'white', 'rose-gold', 'green'] },
  'pixel-8a': { storage: ['128gb', '256gb'], colors: ['black', 'white', 'blue', 'green'] },
  'pixel-7-pro': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'white', 'green'] },
  'pixel-7': { storage: ['128gb', '256gb'], colors: ['black', 'white', 'green'] },
  'pixel-7a': { storage: ['128gb'], colors: ['black', 'white', 'blue'] },
  'pixel-6-pro': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'white', 'gold'] },
  'pixel-6': { storage: ['128gb', '256gb'], colors: ['black', 'red', 'green'] },

  /* ============ Xiaomi ============ */
  'xiaomi-15-ultra': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'silver'] },
  'xiaomi-15-pro': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'green'] },
  'xiaomi-15': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'green'] },
  'xiaomi-14-ultra': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white'] },
  'xiaomi-14-pro': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'green'] },
  'xiaomi-14': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'green'] },
  'xiaomi-14t-pro': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'gray' as ColorId, 'blue'].filter(c => c !== 'gray') as ColorId[] },
  'xiaomi-14t': { storage: ['256gb', '512gb'], colors: ['black', 'silver', 'blue'] },
  'xiaomi-13-ultra': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'green'] },
  'xiaomi-13-pro': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'green'] },
  'xiaomi-13': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'white', 'green'] },
  'xiaomi-13t-pro': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'silver', 'blue', 'green'] },
  'xiaomi-13t': { storage: ['128gb', '256gb'], colors: ['black', 'silver', 'blue', 'green'] },
  'xiaomi-12-pro': { storage: ['128gb', '256gb'], colors: ['black', 'silver', 'purple'] },
  'xiaomi-12': { storage: ['128gb', '256gb'], colors: ['black', 'silver', 'purple', 'green'] },
  'mi-11-ultra': { storage: ['256gb', '512gb'], colors: ['black', 'white'] },
  'mi-11': { storage: ['128gb', '256gb'], colors: ['black', 'white', 'blue'] },

  /* ============ OnePlus ============ */
  'oneplus-13-pro': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'blue'] },
  'oneplus-13': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'blue'] },
  'oneplus-13r': { storage: ['256gb', '512gb'], colors: ['black', 'silver'] },
  'oneplus-12': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'green'] },
  'oneplus-12r': { storage: ['128gb', '256gb'], colors: ['black', 'blue'] },
  'oneplus-11': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'green'] },
  'oneplus-11r': { storage: ['128gb', '256gb'], colors: ['black', 'silver'] },
  'oneplus-10-pro': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'green'] },
  'oneplus-10t': { storage: ['128gb', '256gb'], colors: ['black', 'green'] },
  'oneplus-9-pro': { storage: ['128gb', '256gb'], colors: ['black', 'silver', 'green'] },
  'oneplus-9': { storage: ['128gb', '256gb'], colors: ['black', 'purple', 'blue'] },

  /* ============ Huawei phones ============ */
  'mate-70-pro': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'green'] },
  'p70-pro': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'blue'] },
  'mate-60-pro': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'purple', 'green'] },
  'mate-60': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'purple', 'green'] },
  'mate-50-pro': { storage: ['256gb', '512gb'], colors: ['black', 'silver', 'purple'] },
  'p60-pro': { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'purple'] },
  'p60': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'white', 'purple'] },
  'nova-12': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'white', 'green'] },
  'p50-pro': { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'white', 'gold'] },
  'p50': { storage: ['128gb', '256gb'], colors: ['black', 'white', 'gold'] },
  'p40-pro': { storage: ['128gb', '256gb'], colors: ['black', 'silver', 'gold'] },
  'p40': { storage: ['128gb', '256gb'], colors: ['black', 'silver', 'gold'] },

  /* ============ Apple iPad ============ */
  'ipad-pro-13-m4': { storage: ['256gb', '512gb', '1tb', '2tb'], colors: ['silver', 'space-gray'] },
  'ipad-pro-11-m4': { storage: ['256gb', '512gb', '1tb', '2tb'], colors: ['silver', 'space-gray'] },
  'ipad-pro-12-9-m2': { storage: ['128gb', '256gb', '512gb', '1tb', '2tb'], colors: ['silver', 'space-gray'] },
  'ipad-pro-11-m2': { storage: ['128gb', '256gb', '512gb', '1tb', '2tb'], colors: ['silver', 'space-gray'] },
  'ipad-pro-12-9-m1': { storage: ['128gb', '256gb', '512gb', '1tb', '2tb'], colors: ['silver', 'space-gray'] },
  'ipad-pro-11-m1': { storage: ['128gb', '256gb', '512gb', '1tb', '2tb'], colors: ['silver', 'space-gray'] },
  'ipad-air-7-m3': { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['silver', 'blue', 'purple', 'starlight'] },
  'ipad-air-6-m2': { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['silver', 'blue', 'purple', 'starlight'] },
  'ipad-air-5': { storage: ['64gb', '256gb'], colors: ['silver', 'blue', 'purple', 'starlight'] },
  'ipad-air-4': { storage: ['64gb', '256gb'], colors: ['silver', 'blue', 'green', 'rose-gold', 'space-gray'] },
  'ipad-11': { storage: ['128gb', '256gb', '512gb'], colors: ['silver', 'blue', 'starlight', 'space-gray'] },
  'ipad-10': { storage: ['64gb', '256gb'], colors: ['silver', 'blue', 'starlight', 'rose-gold'] },
  'ipad-9': { storage: ['64gb', '256gb'], colors: ['silver', 'space-gray'] },
  'ipad-mini-7': { storage: ['128gb', '256gb', '512gb'], colors: ['silver', 'starlight', 'blue', 'purple'] },
  'ipad-mini-6': { storage: ['64gb', '256gb'], colors: ['silver', 'starlight', 'space-gray', 'purple'] },

  /* ============ Samsung tablets ============ */
  'galaxy-tab-s10-ultra': { storage: ['256gb', '512gb', '1tb'], colors: ['silver', 'space-gray'] },
  'galaxy-tab-s10-plus': { storage: ['256gb', '512gb'], colors: ['silver', 'space-gray'] },
  'galaxy-tab-s10': { storage: ['128gb', '256gb'], colors: ['silver', 'space-gray'] },
  'galaxy-tab-s10-fe-plus': { storage: ['128gb', '256gb'], colors: ['silver', 'space-gray', 'blue'] },
  'galaxy-tab-s10-fe': { storage: ['128gb', '256gb'], colors: ['silver', 'space-gray', 'blue'] },
  'galaxy-tab-s9-ultra': { storage: ['256gb', '512gb', '1tb'], colors: ['silver', 'space-gray'] },
  'galaxy-tab-s9-plus': { storage: ['256gb', '512gb'], colors: ['silver', 'space-gray'] },
  'galaxy-tab-s9': { storage: ['128gb', '256gb'], colors: ['silver', 'space-gray'] },
  'galaxy-tab-s9-fe': { storage: ['128gb', '256gb'], colors: ['silver', 'space-gray', 'blue'] },
  'galaxy-tab-s8-ultra': { storage: ['128gb', '256gb', '512gb'], colors: ['space-gray'] },
  'galaxy-tab-s8-plus': { storage: ['128gb', '256gb'], colors: ['silver', 'space-gray'] },
  'galaxy-tab-s8': { storage: ['128gb', '256gb'], colors: ['silver', 'space-gray', 'rose-gold'] },
  'galaxy-tab-a9-plus': { storage: ['64gb', '128gb'], colors: ['silver', 'space-gray', 'blue'] },
  'galaxy-tab-a9': { storage: ['64gb', '128gb'], colors: ['silver', 'space-gray', 'blue'] },

  /* ============ Apple AirPods ============ */
  'airpods-max-usbc': { colors: ['midnight', 'starlight', 'blue', 'purple', 'red'] },
  'airpods-max-lightning': { colors: ['silver', 'space-gray', 'gold', 'green', 'red'] },
  'airpods-pro-2-usbc': { colors: ['white'] },
  'airpods-pro-2': { colors: ['white'] },
  'airpods-pro-1': { colors: ['white'] },
  'airpods-4-anc': { colors: ['white'] },
  'airpods-4': { colors: ['white'] },
  'airpods-3': { colors: ['white'] },
  'airpods-2': { colors: ['white'] },

  /* ============ Apple Watch ============ */
  'apple-watch-ultra-2': { colors: ['silver', 'space-gray', 'gold'] },
  'apple-watch-ultra-1': { colors: ['silver'] },
  'apple-watch-series-10': { colors: ['black', 'silver', 'gold', 'rose-gold'] },
  'apple-watch-series-9': { colors: ['black', 'silver', 'gold', 'red'] },
  'apple-watch-series-8': { colors: ['midnight', 'starlight', 'silver', 'red'] },
  'apple-watch-se-2': { colors: ['midnight', 'starlight', 'silver'] },

  /* ============ Gaming consoles (no storage selector needed) ============ */
  'ps5-pro': { colors: ['white'] },
  'ps5-slim-disc': { colors: ['white'] },
  'ps5-slim-digital': { colors: ['white'] },
  'ps5-disc': { colors: ['white'] },
  'ps5-digital': { colors: ['white'] },
  'ps4-pro': { colors: ['black', 'white'] },
  'ps4-slim': { colors: ['black', 'white'] },
  'xbox-series-x': { colors: ['black'] },
  'xbox-series-x-2tb': { colors: ['white', 'black'] },
  'xbox-series-s': { colors: ['white', 'black'] },
  'xbox-series-s-1tb': { colors: ['black'] },
  'switch-2': { colors: ['black', 'red'] },
  'switch-oled': { colors: ['white', 'black', 'red'] },
  'switch-v2': { colors: ['black', 'red', 'blue'] },
  'switch-v1': { colors: ['black', 'red', 'blue'] },
  'switch-lite': { colors: ['blue', 'green', 'gold', 'gray' as ColorId].filter(c => c !== 'gray') as ColorId[] },
};

/* ------------------------------------------------------------------ */
/* Series-level fallback rules (matched by category + brand + name)    */
/* ------------------------------------------------------------------ */

interface SeriesRule {
  /** Lowercase substring match against `model.name` */
  match: (name: string) => boolean;
  spec: ModelSpec;
}

const SMARTPHONE_SERIES: SeriesRule[] = [
  { match: (n) => /ultra|pro max/.test(n), spec: { storage: ['256gb', '512gb', '1tb'], colors: ['black', 'white', 'silver', 'blue'] } },
  { match: (n) => /pro|plus/.test(n), spec: { storage: ['128gb', '256gb', '512gb'], colors: ['black', 'white', 'blue', 'green'] } },
  { match: () => true, spec: { storage: ['128gb', '256gb'], colors: ['black', 'white', 'blue'] } },
];

const TABLET_SERIES: SeriesRule[] = [
  { match: (n) => /pro/.test(n), spec: { storage: ['128gb', '256gb', '512gb', '1tb'], colors: ['silver', 'space-gray'] } },
  { match: () => true, spec: { storage: ['64gb', '128gb', '256gb'], colors: ['silver', 'space-gray', 'blue'] } },
];

const LAPTOP_SERIES: SeriesRule[] = [
  { match: (n) => /max|ultra|alienware|rog|legion|omen/.test(n), spec: { storage: ['512gb', '1tb', '2tb'], colors: ['black', 'silver', 'space-gray'] } },
  { match: (n) => /pro/.test(n), spec: { storage: ['256gb', '512gb', '1tb'], colors: ['silver', 'space-gray', 'starlight'] } },
  { match: () => true, spec: { storage: ['256gb', '512gb'], colors: ['silver', 'space-gray', 'starlight'] } },
];

const HEADPHONE_SERIES: SeriesRule[] = [
  { match: () => true, spec: { colors: ['black', 'white', 'silver', 'blue'] } },
];

const CAMERA_SERIES: SeriesRule[] = [
  { match: () => true, spec: { colors: ['black', 'silver'] } },
];

const WATCH_SERIES: SeriesRule[] = [
  { match: () => true, spec: { colors: ['black', 'silver', 'gold', 'rose-gold', 'midnight', 'starlight'] } },
];

const CONSOLE_SERIES: SeriesRule[] = [
  { match: () => true, spec: { colors: ['black', 'white'] } },
];

const CATEGORY_RULES: Record<string, SeriesRule[]> = {
  smartphones: SMARTPHONE_SERIES,
  tablets: TABLET_SERIES,
  laptops: LAPTOP_SERIES,
  headphones: HEADPHONE_SERIES,
  cameras: CAMERA_SERIES,
  smartwatches: WATCH_SERIES,
  'gaming-consoles': CONSOLE_SERIES,
};

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

/**
 * Resolve the storage + color spec for a given model.
 * Falls back to category/series rules when no explicit override exists.
 */
export function getModelSpec(
  model: Pick<DeviceModel, 'id' | 'name'> | undefined | null,
  categoryId?: string,
): ModelSpec {
  if (model && MODEL_SPECS[model.id]) return MODEL_SPECS[model.id];

  const rules = (categoryId && CATEGORY_RULES[categoryId]) || SMARTPHONE_SERIES;
  const name = (model?.name ?? '').toLowerCase();
  const hit = rules.find((r) => r.match(name));
  return hit?.spec ?? { colors: COMMON_FALLBACK_COLORS };
}

/** Storage options filtered to the ones valid for `model`. */
export function getStorageOptionsForModel(
  model: Pick<DeviceModel, 'id' | 'name'> | undefined | null,
  categoryId?: string,
): StorageOption[] {
  const spec = getModelSpec(model, categoryId);
  if (!spec.storage || spec.storage.length === 0) return [];
  const set = new Set<string>(spec.storage);
  return storageOptions.filter((s) => set.has(s.id));
}

/** Color options filtered to the ones valid for `model` (always includes "Altă culoare"). */
export function getColorOptionsForModel(
  model: Pick<DeviceModel, 'id' | 'name'> | undefined | null,
  categoryId?: string,
): ColorOption[] {
  const spec = getModelSpec(model, categoryId);
  const set = new Set<string>(spec.colors);
  set.add('other'); // always allow "Altă culoare" as escape hatch
  return colorOptions.filter((c) => set.has(c.id));
}

/** Whether the given category supports storage selection at all. */
export function categoryHasStorage(categoryId: string | undefined): boolean {
  if (!categoryId) return false;
  return ['smartphones', 'tablets', 'laptops'].includes(categoryId);
}
