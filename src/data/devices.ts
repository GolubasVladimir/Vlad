export interface DeviceModel {
  id: string;
  name: string;
  basePrice: number;
  image?: string;
}

export interface DeviceBrand {
  id: string;
  name: string;
  logo: string;
  models: DeviceModel[];
}

export interface StorageOption {
  id: string;
  size: string;
  priceModifier: number;
}

export interface ConditionOption {
  id: string;
  label: string;
  description: string;
  priceModifier: number;
}

export interface DeviceCategory {
  id: string;
  name: string;
  icon: string;
  brands: DeviceBrand[];
  hasStorage: boolean;
}

export const deviceCategories: DeviceCategory[] = [
  {
    id: 'smartphones',
    name: 'Smartphones',
    icon: '📱',
    hasStorage: true,
    brands: [
      {
        id: 'apple',
        name: 'Apple',
        logo: '🍎',
        models: [
          { id: 'iphone-15-pro-max', name: 'iPhone 15 Pro Max', basePrice: 650 },
          { id: 'iphone-15-pro', name: 'iPhone 15 Pro', basePrice: 580 },
          { id: 'iphone-15', name: 'iPhone 15', basePrice: 450 },
          { id: 'iphone-14-pro-max', name: 'iPhone 14 Pro Max', basePrice: 520 },
          { id: 'iphone-14-pro', name: 'iPhone 14 Pro', basePrice: 450 },
          { id: 'iphone-14', name: 'iPhone 14', basePrice: 350 },
          { id: 'iphone-13-pro-max', name: 'iPhone 13 Pro Max', basePrice: 400 },
          { id: 'iphone-13', name: 'iPhone 13', basePrice: 280 },
          { id: 'iphone-12', name: 'iPhone 12', basePrice: 200 },
        ],
      },
      {
        id: 'samsung',
        name: 'Samsung',
        logo: '📱',
        models: [
          { id: 'galaxy-s24-ultra', name: 'Galaxy S24 Ultra', basePrice: 580 },
          { id: 'galaxy-s24-plus', name: 'Galaxy S24+', basePrice: 480 },
          { id: 'galaxy-s24', name: 'Galaxy S24', basePrice: 400 },
          { id: 'galaxy-s23-ultra', name: 'Galaxy S23 Ultra', basePrice: 450 },
          { id: 'galaxy-z-fold-5', name: 'Galaxy Z Fold 5', basePrice: 700 },
          { id: 'galaxy-z-flip-5', name: 'Galaxy Z Flip 5', basePrice: 450 },
        ],
      },
      {
        id: 'google',
        name: 'Google',
        logo: '🔵',
        models: [
          { id: 'pixel-8-pro', name: 'Pixel 8 Pro', basePrice: 420 },
          { id: 'pixel-8', name: 'Pixel 8', basePrice: 350 },
          { id: 'pixel-7-pro', name: 'Pixel 7 Pro', basePrice: 300 },
          { id: 'pixel-7', name: 'Pixel 7', basePrice: 250 },
        ],
      },
    ],
  },
  {
    id: 'tablets',
    name: 'Tablets',
    icon: '📲',
    hasStorage: true,
    brands: [
      {
        id: 'apple-tablet',
        name: 'Apple',
        logo: '🍎',
        models: [
          { id: 'ipad-pro-12-9', name: 'iPad Pro 12.9"', basePrice: 550 },
          { id: 'ipad-pro-11', name: 'iPad Pro 11"', basePrice: 450 },
          { id: 'ipad-air-5', name: 'iPad Air (5th Gen)', basePrice: 350 },
          { id: 'ipad-10', name: 'iPad (10th Gen)', basePrice: 280 },
          { id: 'ipad-mini-6', name: 'iPad Mini 6', basePrice: 300 },
        ],
      },
      {
        id: 'samsung-tablet',
        name: 'Samsung',
        logo: '📱',
        models: [
          { id: 'galaxy-tab-s9-ultra', name: 'Galaxy Tab S9 Ultra', basePrice: 500 },
          { id: 'galaxy-tab-s9-plus', name: 'Galaxy Tab S9+', basePrice: 400 },
          { id: 'galaxy-tab-s9', name: 'Galaxy Tab S9', basePrice: 320 },
        ],
      },
    ],
  },
  {
    id: 'laptops',
    name: 'Laptops',
    icon: '💻',
    hasStorage: true,
    brands: [
      {
        id: 'apple-laptop',
        name: 'Apple',
        logo: '🍎',
        models: [
          { id: 'macbook-pro-16-m3', name: 'MacBook Pro 16" M3', basePrice: 1200 },
          { id: 'macbook-pro-14-m3', name: 'MacBook Pro 14" M3', basePrice: 950 },
          { id: 'macbook-air-15-m3', name: 'MacBook Air 15" M3', basePrice: 700 },
          { id: 'macbook-air-13-m3', name: 'MacBook Air 13" M3', basePrice: 600 },
          { id: 'macbook-pro-16-m2', name: 'MacBook Pro 16" M2', basePrice: 900 },
          { id: 'macbook-air-m2', name: 'MacBook Air M2', basePrice: 500 },
        ],
      },
      {
        id: 'dell',
        name: 'Dell',
        logo: '🖥️',
        models: [
          { id: 'xps-15', name: 'XPS 15', basePrice: 600 },
          { id: 'xps-13', name: 'XPS 13', basePrice: 450 },
          { id: 'inspiron-15', name: 'Inspiron 15', basePrice: 250 },
        ],
      },
      {
        id: 'lenovo',
        name: 'Lenovo',
        logo: '💼',
        models: [
          { id: 'thinkpad-x1-carbon', name: 'ThinkPad X1 Carbon', basePrice: 550 },
          { id: 'thinkpad-t14', name: 'ThinkPad T14', basePrice: 400 },
          { id: 'yoga-9i', name: 'Yoga 9i', basePrice: 480 },
        ],
      },
    ],
  },
  {
    id: 'gaming-consoles',
    name: 'Gaming Consoles',
    icon: '🎮',
    hasStorage: false,
    brands: [
      {
        id: 'sony',
        name: 'Sony',
        logo: '🎮',
        models: [
          { id: 'ps5', name: 'PlayStation 5', basePrice: 350 },
          { id: 'ps5-digital', name: 'PlayStation 5 Digital', basePrice: 280 },
          { id: 'ps4-pro', name: 'PlayStation 4 Pro', basePrice: 150 },
          { id: 'ps4-slim', name: 'PlayStation 4 Slim', basePrice: 120 },
          { id: 'psvr2', name: 'PlayStation VR2', basePrice: 280 },
        ],
      },
      {
        id: 'microsoft',
        name: 'Microsoft',
        logo: '🟩',
        models: [
          { id: 'xbox-series-x', name: 'Xbox Series X', basePrice: 320 },
          { id: 'xbox-series-s', name: 'Xbox Series S', basePrice: 180 },
          { id: 'xbox-one-x', name: 'Xbox One X', basePrice: 140 },
          { id: 'xbox-one-s', name: 'Xbox One S', basePrice: 100 },
        ],
      },
      {
        id: 'nintendo',
        name: 'Nintendo',
        logo: '🔴',
        models: [
          { id: 'switch-oled', name: 'Nintendo Switch OLED', basePrice: 220 },
          { id: 'switch', name: 'Nintendo Switch', basePrice: 160 },
          { id: 'switch-lite', name: 'Nintendo Switch Lite', basePrice: 100 },
        ],
      },
      {
        id: 'valve',
        name: 'Valve',
        logo: '🎲',
        models: [
          { id: 'steam-deck-512', name: 'Steam Deck 512GB', basePrice: 350 },
          { id: 'steam-deck-256', name: 'Steam Deck 256GB', basePrice: 280 },
          { id: 'steam-deck-64', name: 'Steam Deck 64GB', basePrice: 220 },
        ],
      },
    ],
  },
  {
    id: 'headphones',
    name: 'Headphones',
    icon: '🎧',
    hasStorage: false,
    brands: [
      {
        id: 'apple-audio',
        name: 'Apple',
        logo: '🍎',
        models: [
          { id: 'airpods-max', name: 'AirPods Max', basePrice: 280 },
          { id: 'airpods-pro-2', name: 'AirPods Pro 2', basePrice: 120 },
          { id: 'airpods-3', name: 'AirPods (3rd Gen)', basePrice: 80 },
          { id: 'airpods-2', name: 'AirPods (2nd Gen)', basePrice: 50 },
        ],
      },
      {
        id: 'sony-audio',
        name: 'Sony',
        logo: '🎵',
        models: [
          { id: 'wh-1000xm5', name: 'WH-1000XM5', basePrice: 180 },
          { id: 'wh-1000xm4', name: 'WH-1000XM4', basePrice: 140 },
          { id: 'wf-1000xm5', name: 'WF-1000XM5', basePrice: 130 },
          { id: 'wf-1000xm4', name: 'WF-1000XM4', basePrice: 90 },
        ],
      },
      {
        id: 'bose',
        name: 'Bose',
        logo: '🔊',
        models: [
          { id: 'qc-ultra', name: 'QuietComfort Ultra', basePrice: 200 },
          { id: 'qc-45', name: 'QuietComfort 45', basePrice: 150 },
          { id: 'qc-earbuds-2', name: 'QuietComfort Earbuds II', basePrice: 130 },
        ],
      },
      {
        id: 'beats',
        name: 'Beats',
        logo: '🅱️',
        models: [
          { id: 'beats-studio-pro', name: 'Beats Studio Pro', basePrice: 150 },
          { id: 'beats-fit-pro', name: 'Beats Fit Pro', basePrice: 90 },
          { id: 'powerbeats-pro', name: 'Powerbeats Pro', basePrice: 70 },
        ],
      },
    ],
  },
  {
    id: 'cameras',
    name: 'Cameras',
    icon: '📷',
    hasStorage: false,
    brands: [
      {
        id: 'sony-camera',
        name: 'Sony',
        logo: '📸',
        models: [
          { id: 'a7-iv', name: 'Alpha 7 IV', basePrice: 1200 },
          { id: 'a7r-v', name: 'Alpha 7R V', basePrice: 1800 },
          { id: 'a7c-ii', name: 'Alpha 7C II', basePrice: 900 },
          { id: 'zv-e10', name: 'ZV-E10', basePrice: 400 },
          { id: 'a6700', name: 'Alpha 6700', basePrice: 700 },
        ],
      },
      {
        id: 'canon',
        name: 'Canon',
        logo: '📷',
        models: [
          { id: 'eos-r5', name: 'EOS R5', basePrice: 1600 },
          { id: 'eos-r6-ii', name: 'EOS R6 Mark II', basePrice: 1100 },
          { id: 'eos-r8', name: 'EOS R8', basePrice: 700 },
          { id: 'eos-r50', name: 'EOS R50', basePrice: 400 },
        ],
      },
      {
        id: 'nikon',
        name: 'Nikon',
        logo: '📷',
        models: [
          { id: 'z8', name: 'Z8', basePrice: 1800 },
          { id: 'z6-iii', name: 'Z6 III', basePrice: 1200 },
          { id: 'z5', name: 'Z5', basePrice: 600 },
          { id: 'zf', name: 'Zf', basePrice: 900 },
        ],
      },
      {
        id: 'fujifilm',
        name: 'Fujifilm',
        logo: '🎞️',
        models: [
          { id: 'x-t5', name: 'X-T5', basePrice: 800 },
          { id: 'x-s20', name: 'X-S20', basePrice: 650 },
          { id: 'x100vi', name: 'X100VI', basePrice: 900 },
          { id: 'gfx-100s', name: 'GFX 100S', basePrice: 2500 },
        ],
      },
      {
        id: 'gopro',
        name: 'GoPro',
        logo: '🏔️',
        models: [
          { id: 'hero-12', name: 'HERO12 Black', basePrice: 200 },
          { id: 'hero-11', name: 'HERO11 Black', basePrice: 150 },
          { id: 'hero-10', name: 'HERO10 Black', basePrice: 100 },
        ],
      },
    ],
  },
  {
    id: 'smartwatches',
    name: 'Smartwatches',
    icon: '⌚',
    hasStorage: false,
    brands: [
      {
        id: 'apple-watch',
        name: 'Apple',
        logo: '🍎',
        models: [
          { id: 'watch-ultra-2', name: 'Apple Watch Ultra 2', basePrice: 400 },
          { id: 'watch-series-9', name: 'Apple Watch Series 9', basePrice: 250 },
          { id: 'watch-se-2', name: 'Apple Watch SE 2', basePrice: 140 },
          { id: 'watch-series-8', name: 'Apple Watch Series 8', basePrice: 180 },
        ],
      },
      {
        id: 'samsung-watch',
        name: 'Samsung',
        logo: '⌚',
        models: [
          { id: 'galaxy-watch-6-classic', name: 'Galaxy Watch 6 Classic', basePrice: 180 },
          { id: 'galaxy-watch-6', name: 'Galaxy Watch 6', basePrice: 150 },
          { id: 'galaxy-watch-5-pro', name: 'Galaxy Watch 5 Pro', basePrice: 160 },
        ],
      },
      {
        id: 'garmin',
        name: 'Garmin',
        logo: '🏃',
        models: [
          { id: 'fenix-7x', name: 'Fenix 7X', basePrice: 350 },
          { id: 'epix-2', name: 'Epix (Gen 2)', basePrice: 400 },
          { id: 'forerunner-965', name: 'Forerunner 965', basePrice: 300 },
          { id: 'venu-3', name: 'Venu 3', basePrice: 200 },
        ],
      },
    ],
  },
];

export const storageOptions: StorageOption[] = [
  { id: '64gb', size: '64 GB', priceModifier: 0.85 },
  { id: '128gb', size: '128 GB', priceModifier: 1.0 },
  { id: '256gb', size: '256 GB', priceModifier: 1.15 },
  { id: '512gb', size: '512 GB', priceModifier: 1.3 },
  { id: '1tb', size: '1 TB', priceModifier: 1.5 },
];

export const conditionOptions: ConditionOption[] = [
  {
    id: 'like-new',
    label: 'Like New',
    description: 'Perfect condition, no scratches or signs of use',
    priceModifier: 1.0,
  },
  {
    id: 'excellent',
    label: 'Excellent',
    description: 'Minor signs of use, no visible scratches',
    priceModifier: 0.9,
  },
  {
    id: 'good',
    label: 'Good',
    description: 'Light scratches, fully functional',
    priceModifier: 0.75,
  },
  {
    id: 'fair',
    label: 'Fair',
    description: 'Visible scratches/dents, fully functional',
    priceModifier: 0.55,
  },
  {
    id: 'poor',
    label: 'Poor',
    description: 'Heavy wear, cracked screen, or issues',
    priceModifier: 0.3,
  },
];

export function calculatePrice(
  basePrice: number,
  storageModifier: number,
  conditionModifier: number
): number {
  return Math.round(basePrice * storageModifier * conditionModifier);
}
