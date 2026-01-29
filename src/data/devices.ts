export interface DeviceModel {
  id: string;
  name: string;
  basePrice: number;
  image?: string;
  /** Whether this model is supported for selling. Defaults to true if not specified. */
  supported?: boolean;
  /** Message to show when model is not supported */
  unsupportedMessage?: string;
}

export interface DeviceBrand {
  id: string;
  name: string;
  logo: string;
  models: DeviceModel[];
  /** Minimum supported model description for display purposes */
  minSupportedModel?: string;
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
        minSupportedModel: 'iPhone 13 and newer',
        models: [
          { id: 'iphone-16-pro-max', name: 'iPhone 16 Pro Max', basePrice: 14625 },
          { id: 'iphone-16-pro', name: 'iPhone 16 Pro', basePrice: 13260 },
          { id: 'iphone-16', name: 'iPhone 16', basePrice: 10725 },
          { id: 'iphone-15-pro-max', name: 'iPhone 15 Pro Max', basePrice: 12675 },
          { id: 'iphone-15-pro', name: 'iPhone 15 Pro', basePrice: 11310 },
          { id: 'iphone-15', name: 'iPhone 15', basePrice: 8775 },
          { id: 'iphone-14-pro-max', name: 'iPhone 14 Pro Max', basePrice: 10140 },
          { id: 'iphone-14-pro', name: 'iPhone 14 Pro', basePrice: 8775 },
          { id: 'iphone-14', name: 'iPhone 14', basePrice: 6825 },
          { id: 'iphone-13-pro-max', name: 'iPhone 13 Pro Max', basePrice: 7800 },
          { id: 'iphone-13-pro', name: 'iPhone 13 Pro', basePrice: 6825 },
          { id: 'iphone-13', name: 'iPhone 13', basePrice: 5460 },
          // Unsupported older models
          { id: 'iphone-12-pro-max', name: 'iPhone 12 Pro Max', basePrice: 4500, supported: false, unsupportedMessage: 'We only accept iPhone 13 and newer models' },
          { id: 'iphone-12-pro', name: 'iPhone 12 Pro', basePrice: 4000, supported: false, unsupportedMessage: 'We only accept iPhone 13 and newer models' },
          { id: 'iphone-12', name: 'iPhone 12', basePrice: 3500, supported: false, unsupportedMessage: 'We only accept iPhone 13 and newer models' },
          { id: 'iphone-11-pro-max', name: 'iPhone 11 Pro Max', basePrice: 3000, supported: false, unsupportedMessage: 'We only accept iPhone 13 and newer models' },
          { id: 'iphone-11-pro', name: 'iPhone 11 Pro', basePrice: 2500, supported: false, unsupportedMessage: 'We only accept iPhone 13 and newer models' },
          { id: 'iphone-11', name: 'iPhone 11', basePrice: 2000, supported: false, unsupportedMessage: 'We only accept iPhone 13 and newer models' },
        ],
      },
      {
        id: 'samsung',
        name: 'Samsung',
        logo: '📱',
        minSupportedModel: 'Galaxy S10 and newer',
        models: [
          { id: 'galaxy-s24-ultra', name: 'Galaxy S24 Ultra', basePrice: 11310 },
          { id: 'galaxy-s24-plus', name: 'Galaxy S24+', basePrice: 9360 },
          { id: 'galaxy-s24', name: 'Galaxy S24', basePrice: 7800 },
          { id: 'galaxy-s23-ultra', name: 'Galaxy S23 Ultra', basePrice: 8775 },
          { id: 'galaxy-s23-plus', name: 'Galaxy S23+', basePrice: 7410 },
          { id: 'galaxy-s23', name: 'Galaxy S23', basePrice: 6240 },
          { id: 'galaxy-s22-ultra', name: 'Galaxy S22 Ultra', basePrice: 6825 },
          { id: 'galaxy-s22-plus', name: 'Galaxy S22+', basePrice: 5460 },
          { id: 'galaxy-s22', name: 'Galaxy S22', basePrice: 4680 },
          { id: 'galaxy-s21-ultra', name: 'Galaxy S21 Ultra', basePrice: 5460 },
          { id: 'galaxy-s21-plus', name: 'Galaxy S21+', basePrice: 4290 },
          { id: 'galaxy-s21', name: 'Galaxy S21', basePrice: 3510 },
          { id: 'galaxy-s20-ultra', name: 'Galaxy S20 Ultra', basePrice: 4290 },
          { id: 'galaxy-s20-plus', name: 'Galaxy S20+', basePrice: 3510 },
          { id: 'galaxy-s20', name: 'Galaxy S20', basePrice: 2925 },
          { id: 'galaxy-s10-plus', name: 'Galaxy S10+', basePrice: 2730 },
          { id: 'galaxy-s10', name: 'Galaxy S10', basePrice: 2340 },
          { id: 'galaxy-s10e', name: 'Galaxy S10e', basePrice: 1950 },
          { id: 'galaxy-z-fold-5', name: 'Galaxy Z Fold 5', basePrice: 13650 },
          { id: 'galaxy-z-fold-4', name: 'Galaxy Z Fold 4', basePrice: 10725 },
          { id: 'galaxy-z-flip-5', name: 'Galaxy Z Flip 5', basePrice: 8775 },
          { id: 'galaxy-z-flip-4', name: 'Galaxy Z Flip 4', basePrice: 6825 },
          // Unsupported older models
          { id: 'galaxy-s9-plus', name: 'Galaxy S9+', basePrice: 1500, supported: false, unsupportedMessage: 'We only accept Galaxy S10 and newer models' },
          { id: 'galaxy-s9', name: 'Galaxy S9', basePrice: 1200, supported: false, unsupportedMessage: 'We only accept Galaxy S10 and newer models' },
          { id: 'galaxy-s8-plus', name: 'Galaxy S8+', basePrice: 1000, supported: false, unsupportedMessage: 'We only accept Galaxy S10 and newer models' },
          { id: 'galaxy-s8', name: 'Galaxy S8', basePrice: 800, supported: false, unsupportedMessage: 'We only accept Galaxy S10 and newer models' },
        ],
      },
      {
        id: 'google',
        name: 'Google',
        logo: '🔵',
        minSupportedModel: 'Pixel 6 and newer',
        models: [
          { id: 'pixel-9-pro-xl', name: 'Pixel 9 Pro XL', basePrice: 9750 },
          { id: 'pixel-9-pro', name: 'Pixel 9 Pro', basePrice: 8775 },
          { id: 'pixel-9', name: 'Pixel 9', basePrice: 7410 },
          { id: 'pixel-8-pro', name: 'Pixel 8 Pro', basePrice: 8190 },
          { id: 'pixel-8', name: 'Pixel 8', basePrice: 6825 },
          { id: 'pixel-7-pro', name: 'Pixel 7 Pro', basePrice: 5850 },
          { id: 'pixel-7', name: 'Pixel 7', basePrice: 4875 },
          { id: 'pixel-6-pro', name: 'Pixel 6 Pro', basePrice: 4290 },
          { id: 'pixel-6', name: 'Pixel 6', basePrice: 3510 },
          // Unsupported older models
          { id: 'pixel-5', name: 'Pixel 5', basePrice: 2500, supported: false, unsupportedMessage: 'We only accept Pixel 6 and newer models' },
          { id: 'pixel-4-xl', name: 'Pixel 4 XL', basePrice: 2000, supported: false, unsupportedMessage: 'We only accept Pixel 6 and newer models' },
          { id: 'pixel-4', name: 'Pixel 4', basePrice: 1500, supported: false, unsupportedMessage: 'We only accept Pixel 6 and newer models' },
        ],
      },
      {
        id: 'xiaomi',
        name: 'Xiaomi',
        logo: '🟠',
        minSupportedModel: 'Mi 11 and newer',
        models: [
          { id: 'xiaomi-14-ultra', name: 'Xiaomi 14 Ultra', basePrice: 8775 },
          { id: 'xiaomi-14-pro', name: 'Xiaomi 14 Pro', basePrice: 7410 },
          { id: 'xiaomi-14', name: 'Xiaomi 14', basePrice: 6240 },
          { id: 'xiaomi-13-ultra', name: 'Xiaomi 13 Ultra', basePrice: 6825 },
          { id: 'xiaomi-13-pro', name: 'Xiaomi 13 Pro', basePrice: 5850 },
          { id: 'xiaomi-13', name: 'Xiaomi 13', basePrice: 4875 },
          { id: 'xiaomi-12-pro', name: 'Xiaomi 12 Pro', basePrice: 4290 },
          { id: 'xiaomi-12', name: 'Xiaomi 12', basePrice: 3510 },
          { id: 'mi-11-ultra', name: 'Mi 11 Ultra', basePrice: 3510 },
          { id: 'mi-11', name: 'Mi 11', basePrice: 2730 },
          // Unsupported older models
          { id: 'mi-10-pro', name: 'Mi 10 Pro', basePrice: 2000, supported: false, unsupportedMessage: 'We only accept Mi 11 and newer models' },
          { id: 'mi-10', name: 'Mi 10', basePrice: 1500, supported: false, unsupportedMessage: 'We only accept Mi 11 and newer models' },
        ],
      },
      {
        id: 'oneplus',
        name: 'OnePlus',
        logo: '🔴',
        minSupportedModel: 'OnePlus 9 and newer',
        models: [
          { id: 'oneplus-12', name: 'OnePlus 12', basePrice: 7800 },
          { id: 'oneplus-11', name: 'OnePlus 11', basePrice: 6240 },
          { id: 'oneplus-10-pro', name: 'OnePlus 10 Pro', basePrice: 4875 },
          { id: 'oneplus-10t', name: 'OnePlus 10T', basePrice: 4290 },
          { id: 'oneplus-9-pro', name: 'OnePlus 9 Pro', basePrice: 3510 },
          { id: 'oneplus-9', name: 'OnePlus 9', basePrice: 2925 },
          // Unsupported older models
          { id: 'oneplus-8-pro', name: 'OnePlus 8 Pro', basePrice: 2000, supported: false, unsupportedMessage: 'We only accept OnePlus 9 and newer models' },
          { id: 'oneplus-8', name: 'OnePlus 8', basePrice: 1500, supported: false, unsupportedMessage: 'We only accept OnePlus 9 and newer models' },
        ],
      },
      {
        id: 'huawei',
        name: 'Huawei',
        logo: '🔶',
        minSupportedModel: 'P40 and newer',
        models: [
          { id: 'mate-60-pro', name: 'Mate 60 Pro', basePrice: 7800 },
          { id: 'mate-60', name: 'Mate 60', basePrice: 6825 },
          { id: 'p60-pro', name: 'P60 Pro', basePrice: 6825 },
          { id: 'p60', name: 'P60', basePrice: 5460 },
          { id: 'p50-pro', name: 'P50 Pro', basePrice: 4290 },
          { id: 'p50', name: 'P50', basePrice: 3510 },
          { id: 'p40-pro', name: 'P40 Pro', basePrice: 2925 },
          { id: 'p40', name: 'P40', basePrice: 2340 },
          // Unsupported older models
          { id: 'p30-pro', name: 'P30 Pro', basePrice: 1500, supported: false, unsupportedMessage: 'We only accept P40 and newer models' },
          { id: 'p30', name: 'P30', basePrice: 1000, supported: false, unsupportedMessage: 'We only accept P40 and newer models' },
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
        minSupportedModel: 'iPad Pro (2020) and newer',
        models: [
          { id: 'ipad-pro-13-m4', name: 'iPad Pro 13" M4', basePrice: 650 },
          { id: 'ipad-pro-11-m4', name: 'iPad Pro 11" M4', basePrice: 550 },
          { id: 'ipad-pro-12-9-m2', name: 'iPad Pro 12.9" M2', basePrice: 550 },
          { id: 'ipad-pro-11-m2', name: 'iPad Pro 11" M2', basePrice: 450 },
          { id: 'ipad-air-6', name: 'iPad Air (6th Gen)', basePrice: 400 },
          { id: 'ipad-air-5', name: 'iPad Air (5th Gen)', basePrice: 350 },
          { id: 'ipad-10', name: 'iPad (10th Gen)', basePrice: 280 },
          { id: 'ipad-9', name: 'iPad (9th Gen)', basePrice: 200 },
          { id: 'ipad-mini-6', name: 'iPad Mini 6', basePrice: 300 },
          // Unsupported older models
          { id: 'ipad-pro-12-9-2018', name: 'iPad Pro 12.9" (2018)', basePrice: 200, supported: false, unsupportedMessage: 'We only accept iPad Pro (2020) and newer models' },
          { id: 'ipad-7', name: 'iPad (7th Gen)', basePrice: 120, supported: false, unsupportedMessage: 'We only accept iPad (9th Gen) and newer' },
        ],
      },
      {
        id: 'samsung-tablet',
        name: 'Samsung',
        logo: '📱',
        minSupportedModel: 'Galaxy Tab S7 and newer',
        models: [
          { id: 'galaxy-tab-s9-ultra', name: 'Galaxy Tab S9 Ultra', basePrice: 500 },
          { id: 'galaxy-tab-s9-plus', name: 'Galaxy Tab S9+', basePrice: 400 },
          { id: 'galaxy-tab-s9', name: 'Galaxy Tab S9', basePrice: 320 },
          { id: 'galaxy-tab-s8-ultra', name: 'Galaxy Tab S8 Ultra', basePrice: 380 },
          { id: 'galaxy-tab-s8-plus', name: 'Galaxy Tab S8+', basePrice: 300 },
          { id: 'galaxy-tab-s8', name: 'Galaxy Tab S8', basePrice: 250 },
          { id: 'galaxy-tab-s7-plus', name: 'Galaxy Tab S7+', basePrice: 220 },
          { id: 'galaxy-tab-s7', name: 'Galaxy Tab S7', basePrice: 180 },
          // Unsupported older models
          { id: 'galaxy-tab-s6', name: 'Galaxy Tab S6', basePrice: 120, supported: false, unsupportedMessage: 'We only accept Galaxy Tab S7 and newer models' },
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
        minSupportedModel: 'MacBook with M1 chip and newer',
        models: [
          { id: 'macbook-pro-16-m3-max', name: 'MacBook Pro 16" M3 Max', basePrice: 1500 },
          { id: 'macbook-pro-16-m3-pro', name: 'MacBook Pro 16" M3 Pro', basePrice: 1200 },
          { id: 'macbook-pro-14-m3-pro', name: 'MacBook Pro 14" M3 Pro', basePrice: 1000 },
          { id: 'macbook-pro-14-m3', name: 'MacBook Pro 14" M3', basePrice: 800 },
          { id: 'macbook-air-15-m3', name: 'MacBook Air 15" M3', basePrice: 700 },
          { id: 'macbook-air-13-m3', name: 'MacBook Air 13" M3', basePrice: 600 },
          { id: 'macbook-pro-16-m2-max', name: 'MacBook Pro 16" M2 Max', basePrice: 1100 },
          { id: 'macbook-pro-16-m2-pro', name: 'MacBook Pro 16" M2 Pro', basePrice: 900 },
          { id: 'macbook-air-15-m2', name: 'MacBook Air 15" M2', basePrice: 600 },
          { id: 'macbook-air-m2', name: 'MacBook Air M2', basePrice: 500 },
          { id: 'macbook-pro-14-m1-pro', name: 'MacBook Pro 14" M1 Pro', basePrice: 700 },
          { id: 'macbook-pro-16-m1-pro', name: 'MacBook Pro 16" M1 Pro', basePrice: 800 },
          { id: 'macbook-air-m1', name: 'MacBook Air M1', basePrice: 400 },
          { id: 'macbook-pro-13-m1', name: 'MacBook Pro 13" M1', basePrice: 450 },
          // Unsupported Intel models
          { id: 'macbook-pro-16-2019', name: 'MacBook Pro 16" (2019)', basePrice: 350, supported: false, unsupportedMessage: 'We only accept MacBooks with M1 chip and newer' },
          { id: 'macbook-pro-13-2020-intel', name: 'MacBook Pro 13" (2020 Intel)', basePrice: 280, supported: false, unsupportedMessage: 'We only accept MacBooks with M1 chip and newer' },
          { id: 'macbook-air-2020-intel', name: 'MacBook Air (2020 Intel)', basePrice: 200, supported: false, unsupportedMessage: 'We only accept MacBooks with M1 chip and newer' },
        ],
      },
      {
        id: 'dell',
        name: 'Dell',
        logo: '🖥️',
        minSupportedModel: 'XPS (2021) and newer',
        models: [
          { id: 'xps-16-2024', name: 'XPS 16 (2024)', basePrice: 700 },
          { id: 'xps-15-2024', name: 'XPS 15 (2024)', basePrice: 600 },
          { id: 'xps-14-2024', name: 'XPS 14 (2024)', basePrice: 550 },
          { id: 'xps-13-plus-2024', name: 'XPS 13 Plus (2024)', basePrice: 500 },
          { id: 'xps-15-2023', name: 'XPS 15 (2023)', basePrice: 500 },
          { id: 'xps-13-plus-2023', name: 'XPS 13 Plus (2023)', basePrice: 420 },
          { id: 'xps-15-2022', name: 'XPS 15 (2022)', basePrice: 420 },
          { id: 'xps-13-2022', name: 'XPS 13 (2022)', basePrice: 350 },
          { id: 'xps-15-2021', name: 'XPS 15 (2021)', basePrice: 350 },
          { id: 'xps-13-2021', name: 'XPS 13 (2021)', basePrice: 280 },
          { id: 'inspiron-16-plus', name: 'Inspiron 16 Plus', basePrice: 300 },
          { id: 'inspiron-15', name: 'Inspiron 15', basePrice: 250 },
          // Unsupported older models
          { id: 'xps-15-2020', name: 'XPS 15 (2020)', basePrice: 250, supported: false, unsupportedMessage: 'We only accept XPS (2021) and newer models' },
          { id: 'xps-13-2020', name: 'XPS 13 (2020)', basePrice: 200, supported: false, unsupportedMessage: 'We only accept XPS (2021) and newer models' },
        ],
      },
      {
        id: 'lenovo',
        name: 'Lenovo',
        logo: '💼',
        minSupportedModel: 'ThinkPad (2021) and newer',
        models: [
          { id: 'thinkpad-x1-carbon-gen-12', name: 'ThinkPad X1 Carbon Gen 12', basePrice: 700 },
          { id: 'thinkpad-x1-carbon-gen-11', name: 'ThinkPad X1 Carbon Gen 11', basePrice: 600 },
          { id: 'thinkpad-x1-carbon-gen-10', name: 'ThinkPad X1 Carbon Gen 10', basePrice: 500 },
          { id: 'thinkpad-x1-carbon-gen-9', name: 'ThinkPad X1 Carbon Gen 9', basePrice: 400 },
          { id: 'thinkpad-t14s-gen-4', name: 'ThinkPad T14s Gen 4', basePrice: 500 },
          { id: 'thinkpad-t14-gen-4', name: 'ThinkPad T14 Gen 4', basePrice: 400 },
          { id: 'yoga-9i-gen-8', name: 'Yoga 9i Gen 8', basePrice: 550 },
          { id: 'yoga-9i-gen-7', name: 'Yoga 9i Gen 7', basePrice: 450 },
          // Unsupported older models
          { id: 'thinkpad-x1-carbon-gen-8', name: 'ThinkPad X1 Carbon Gen 8', basePrice: 300, supported: false, unsupportedMessage: 'We only accept ThinkPad (2021) and newer models' },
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
        minSupportedModel: 'PlayStation 4 Pro and newer',
        models: [
          { id: 'ps5-pro', name: 'PlayStation 5 Pro', basePrice: 450 },
          { id: 'ps5', name: 'PlayStation 5', basePrice: 350 },
          { id: 'ps5-digital', name: 'PlayStation 5 Digital', basePrice: 280 },
          { id: 'ps4-pro', name: 'PlayStation 4 Pro', basePrice: 150 },
          { id: 'psvr2', name: 'PlayStation VR2', basePrice: 280 },
          // Unsupported older models
          { id: 'ps4-slim', name: 'PlayStation 4 Slim', basePrice: 120, supported: false, unsupportedMessage: 'We only accept PlayStation 4 Pro and newer models' },
          { id: 'ps4', name: 'PlayStation 4', basePrice: 100, supported: false, unsupportedMessage: 'We only accept PlayStation 4 Pro and newer models' },
        ],
      },
      {
        id: 'microsoft',
        name: 'Microsoft',
        logo: '🟩',
        minSupportedModel: 'Xbox One X and newer',
        models: [
          { id: 'xbox-series-x', name: 'Xbox Series X', basePrice: 320 },
          { id: 'xbox-series-s', name: 'Xbox Series S', basePrice: 180 },
          { id: 'xbox-one-x', name: 'Xbox One X', basePrice: 140 },
          // Unsupported older models
          { id: 'xbox-one-s', name: 'Xbox One S', basePrice: 100, supported: false, unsupportedMessage: 'We only accept Xbox One X and newer models' },
          { id: 'xbox-one', name: 'Xbox One', basePrice: 80, supported: false, unsupportedMessage: 'We only accept Xbox One X and newer models' },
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
          { id: 'steam-deck-oled-1tb', name: 'Steam Deck OLED 1TB', basePrice: 400 },
          { id: 'steam-deck-oled-512', name: 'Steam Deck OLED 512GB', basePrice: 350 },
          { id: 'steam-deck-512', name: 'Steam Deck 512GB', basePrice: 300 },
          { id: 'steam-deck-256', name: 'Steam Deck 256GB', basePrice: 250 },
          { id: 'steam-deck-64', name: 'Steam Deck 64GB', basePrice: 180 },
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
        minSupportedModel: 'AirPods (3rd Gen) and newer',
        models: [
          { id: 'airpods-max', name: 'AirPods Max', basePrice: 280 },
          { id: 'airpods-pro-2', name: 'AirPods Pro 2', basePrice: 120 },
          { id: 'airpods-4-anc', name: 'AirPods 4 (ANC)', basePrice: 100 },
          { id: 'airpods-4', name: 'AirPods 4', basePrice: 80 },
          { id: 'airpods-3', name: 'AirPods (3rd Gen)', basePrice: 70 },
          // Unsupported older models
          { id: 'airpods-2', name: 'AirPods (2nd Gen)', basePrice: 50, supported: false, unsupportedMessage: 'We only accept AirPods (3rd Gen) and newer' },
          { id: 'airpods-1', name: 'AirPods (1st Gen)', basePrice: 30, supported: false, unsupportedMessage: 'We only accept AirPods (3rd Gen) and newer' },
        ],
      },
      {
        id: 'sony-audio',
        name: 'Sony',
        logo: '🎵',
        minSupportedModel: 'WH-1000XM4 and newer',
        models: [
          { id: 'wh-1000xm5', name: 'WH-1000XM5', basePrice: 180 },
          { id: 'wh-1000xm4', name: 'WH-1000XM4', basePrice: 140 },
          { id: 'wf-1000xm5', name: 'WF-1000XM5', basePrice: 130 },
          { id: 'wf-1000xm4', name: 'WF-1000XM4', basePrice: 90 },
          // Unsupported older models
          { id: 'wh-1000xm3', name: 'WH-1000XM3', basePrice: 80, supported: false, unsupportedMessage: 'We only accept WH-1000XM4 and newer models' },
          { id: 'wf-1000xm3', name: 'WF-1000XM3', basePrice: 50, supported: false, unsupportedMessage: 'We only accept WF-1000XM4 and newer models' },
        ],
      },
      {
        id: 'bose',
        name: 'Bose',
        logo: '🔊',
        minSupportedModel: 'QuietComfort 45 and newer',
        models: [
          { id: 'qc-ultra-headphones', name: 'QuietComfort Ultra Headphones', basePrice: 220 },
          { id: 'qc-headphones', name: 'QuietComfort Headphones', basePrice: 180 },
          { id: 'qc-45', name: 'QuietComfort 45', basePrice: 150 },
          { id: 'qc-ultra-earbuds', name: 'QuietComfort Ultra Earbuds', basePrice: 150 },
          { id: 'qc-earbuds-2', name: 'QuietComfort Earbuds II', basePrice: 130 },
          // Unsupported older models
          { id: 'qc-35-ii', name: 'QuietComfort 35 II', basePrice: 100, supported: false, unsupportedMessage: 'We only accept QuietComfort 45 and newer models' },
          { id: 'qc-earbuds', name: 'QuietComfort Earbuds', basePrice: 80, supported: false, unsupportedMessage: 'We only accept QuietComfort Earbuds II and newer' },
        ],
      },
      {
        id: 'beats',
        name: 'Beats',
        logo: '🅱️',
        models: [
          { id: 'beats-studio-pro', name: 'Beats Studio Pro', basePrice: 150 },
          { id: 'beats-fit-pro', name: 'Beats Fit Pro', basePrice: 90 },
          { id: 'beats-solo-4', name: 'Beats Solo 4', basePrice: 100 },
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
          { id: 'a7c', name: 'Alpha 7C', basePrice: 700 },
          { id: 'zv-e10', name: 'ZV-E10', basePrice: 400 },
          { id: 'a6700', name: 'Alpha 6700', basePrice: 700 },
          { id: 'a6600', name: 'Alpha 6600', basePrice: 500 },
        ],
      },
      {
        id: 'canon',
        name: 'Canon',
        logo: '📷',
        models: [
          { id: 'eos-r5-ii', name: 'EOS R5 Mark II', basePrice: 2000 },
          { id: 'eos-r5', name: 'EOS R5', basePrice: 1600 },
          { id: 'eos-r6-ii', name: 'EOS R6 Mark II', basePrice: 1100 },
          { id: 'eos-r8', name: 'EOS R8', basePrice: 700 },
          { id: 'eos-r7', name: 'EOS R7', basePrice: 600 },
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
          { id: 'z30', name: 'Z30', basePrice: 400 },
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
          { id: 'x100v', name: 'X100V', basePrice: 700 },
          { id: 'gfx-100s', name: 'GFX 100S', basePrice: 2500 },
        ],
      },
      {
        id: 'gopro',
        name: 'GoPro',
        logo: '🏔️',
        minSupportedModel: 'HERO10 and newer',
        models: [
          { id: 'hero-13', name: 'HERO13 Black', basePrice: 250 },
          { id: 'hero-12', name: 'HERO12 Black', basePrice: 200 },
          { id: 'hero-11', name: 'HERO11 Black', basePrice: 150 },
          { id: 'hero-10', name: 'HERO10 Black', basePrice: 100 },
          // Unsupported older models
          { id: 'hero-9', name: 'HERO9 Black', basePrice: 70, supported: false, unsupportedMessage: 'We only accept HERO10 and newer models' },
          { id: 'hero-8', name: 'HERO8 Black', basePrice: 50, supported: false, unsupportedMessage: 'We only accept HERO10 and newer models' },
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
        minSupportedModel: 'Apple Watch Series 7 and newer',
        models: [
          { id: 'watch-ultra-2', name: 'Apple Watch Ultra 2', basePrice: 400 },
          { id: 'watch-ultra', name: 'Apple Watch Ultra', basePrice: 350 },
          { id: 'watch-series-10', name: 'Apple Watch Series 10', basePrice: 280 },
          { id: 'watch-series-9', name: 'Apple Watch Series 9', basePrice: 250 },
          { id: 'watch-series-8', name: 'Apple Watch Series 8', basePrice: 180 },
          { id: 'watch-series-7', name: 'Apple Watch Series 7', basePrice: 150 },
          { id: 'watch-se-2', name: 'Apple Watch SE 2', basePrice: 140 },
          // Unsupported older models
          { id: 'watch-series-6', name: 'Apple Watch Series 6', basePrice: 120, supported: false, unsupportedMessage: 'We only accept Apple Watch Series 7 and newer' },
          { id: 'watch-series-5', name: 'Apple Watch Series 5', basePrice: 90, supported: false, unsupportedMessage: 'We only accept Apple Watch Series 7 and newer' },
          { id: 'watch-se', name: 'Apple Watch SE', basePrice: 80, supported: false, unsupportedMessage: 'We only accept Apple Watch SE 2 and newer' },
        ],
      },
      {
        id: 'samsung-watch',
        name: 'Samsung',
        logo: '⌚',
        minSupportedModel: 'Galaxy Watch 4 and newer',
        models: [
          { id: 'galaxy-watch-7', name: 'Galaxy Watch 7', basePrice: 200 },
          { id: 'galaxy-watch-ultra', name: 'Galaxy Watch Ultra', basePrice: 350 },
          { id: 'galaxy-watch-6-classic', name: 'Galaxy Watch 6 Classic', basePrice: 180 },
          { id: 'galaxy-watch-6', name: 'Galaxy Watch 6', basePrice: 150 },
          { id: 'galaxy-watch-5-pro', name: 'Galaxy Watch 5 Pro', basePrice: 160 },
          { id: 'galaxy-watch-5', name: 'Galaxy Watch 5', basePrice: 120 },
          { id: 'galaxy-watch-4-classic', name: 'Galaxy Watch 4 Classic', basePrice: 100 },
          { id: 'galaxy-watch-4', name: 'Galaxy Watch 4', basePrice: 80 },
          // Unsupported older models
          { id: 'galaxy-watch-3', name: 'Galaxy Watch 3', basePrice: 60, supported: false, unsupportedMessage: 'We only accept Galaxy Watch 4 and newer models' },
          { id: 'galaxy-watch-active-2', name: 'Galaxy Watch Active 2', basePrice: 50, supported: false, unsupportedMessage: 'We only accept Galaxy Watch 4 and newer models' },
        ],
      },
      {
        id: 'garmin',
        name: 'Garmin',
        logo: '🏃',
        models: [
          { id: 'fenix-8', name: 'Fenix 8', basePrice: 450 },
          { id: 'fenix-7x', name: 'Fenix 7X', basePrice: 350 },
          { id: 'fenix-7', name: 'Fenix 7', basePrice: 300 },
          { id: 'epix-2-pro', name: 'Epix Pro (Gen 2)', basePrice: 450 },
          { id: 'epix-2', name: 'Epix (Gen 2)', basePrice: 400 },
          { id: 'forerunner-965', name: 'Forerunner 965', basePrice: 300 },
          { id: 'forerunner-265', name: 'Forerunner 265', basePrice: 220 },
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
  { id: '2tb', size: '2 TB', priceModifier: 1.7 },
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

/**
 * Helper to check if a model is supported for selling
 */
export function isModelSupported(model: DeviceModel): boolean {
  return model.supported !== false;
}
