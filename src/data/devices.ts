// Import category images
import smartphonesImg from '@/assets/categories/smartphones.png';
import tabletsImg from '@/assets/categories/tablets.png';
import laptopsImg from '@/assets/categories/laptops.png';
import gamingConsolesImg from '@/assets/categories/gaming-consoles.png';
import headphonesImg from '@/assets/categories/headphones.png';
import camerasImg from '@/assets/categories/cameras.png';
import smartwatchesImg from '@/assets/categories/smartwatches.png';

// Import brand logos
import appleLogo from '@/assets/brands/apple.svg';
import googleLogo from '@/assets/brands/google.svg';
import xiaomiLogo from '@/assets/brands/xiaomi.svg';
import dellLogo from '@/assets/brands/dell.svg';
import lenovoLogo from '@/assets/brands/lenovo.png';
import sonyLogo from '@/assets/brands/sony.svg';
import nintendoLogo from '@/assets/brands/nintendo.svg';
import samsungLogo from '@/assets/brands/samsung.svg';
import oneplusLogo from '@/assets/brands/oneplus.svg';
import huaweiLogo from '@/assets/brands/huawei.svg';
import microsoftLogo from '@/assets/brands/microsoft.svg';
import valveLogo from '@/assets/brands/valve.svg';
import boseLogo from '@/assets/brands/bose.svg';
import beatsLogo from '@/assets/brands/beats.svg';
import canonLogo from '@/assets/brands/canon.svg';
import nikonLogo from '@/assets/brands/nikon.svg';
import fujifilmLogo from '@/assets/brands/fujifilm.svg';
import goproLogo from '@/assets/brands/gopro.svg';
import garminLogo from '@/assets/brands/garmin.svg';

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

export interface ColorOption {
  id: string;
  name: string;
  hex: string;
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
  icon: string; // Now stores image path instead of emoji
  brands: DeviceBrand[];
  hasStorage: boolean;
}

// Brand logo mapping - used to replace emojis with actual logos
export const brandLogos: Record<string, string> = {
  'apple': appleLogo,
  'apple-tablet': appleLogo,
  'apple-laptop': appleLogo,
  'apple-audio': appleLogo,
  'apple-watch': appleLogo,
  'google': googleLogo,
  'xiaomi': xiaomiLogo,
  'dell': dellLogo,
  'lenovo': lenovoLogo,
  'sony': sonyLogo,
  'sony-camera': sonyLogo,
  'sony-audio': sonyLogo,
  'nintendo': nintendoLogo,
  'samsung': samsungLogo,
  'samsung-tablet': samsungLogo,
  'samsung-watch': samsungLogo,
  'oneplus': oneplusLogo,
  'huawei': huaweiLogo,
  'microsoft': microsoftLogo,
  'valve': valveLogo,
  'bose': boseLogo,
  'beats': beatsLogo,
  'canon': canonLogo,
  'nikon': nikonLogo,
  'fujifilm': fujifilmLogo,
  'gopro': goproLogo,
  'garmin': garminLogo,
};

// Get brand logo (returns logo path or null for text fallback)
export const getBrandLogo = (brandId: string): string | null => {
  return brandLogos[brandId] || null;
};

export const deviceCategories: DeviceCategory[] = [
  {
    id: 'smartphones',
    name: 'Smartphones',
    icon: smartphonesImg,
    hasStorage: true,
    brands: [
      {
        id: 'apple',
        name: 'Apple',
        logo: '🍎',
        minSupportedModel: 'iPhone 13 and newer',
        models: [
          { id: 'iphone-17-pro-max', name: 'iPhone 17 Pro Max', basePrice: 16200 },
          { id: 'iphone-17-pro', name: 'iPhone 17 Pro', basePrice: 14850 },
          { id: 'iphone-17', name: 'iPhone 17', basePrice: 12000 },
          { id: 'iphone-17-plus', name: 'iPhone 17 Plus', basePrice: 13200 },
          { id: 'iphone-16-pro-max', name: 'iPhone 16 Pro Max', basePrice: 14625 },
          { id: 'iphone-16-pro', name: 'iPhone 16 Pro', basePrice: 13260 },
          { id: 'iphone-16', name: 'iPhone 16', basePrice: 10725 },
          { id: 'iphone-15-pro-max', name: 'iPhone 15 Pro Max', basePrice: 12675 },
          { id: 'iphone-15-pro', name: 'iPhone 15 Pro', basePrice: 11310 },
          { id: 'iphone-15', name: 'iPhone 15', basePrice: 8775 },
          { id: 'iphone-15-plus', name: 'iPhone 15 Plus', basePrice: 9750 },
          { id: 'iphone-14-pro-max', name: 'iPhone 14 Pro Max', basePrice: 10140 },
          { id: 'iphone-14-pro', name: 'iPhone 14 Pro', basePrice: 8775 },
          { id: 'iphone-14', name: 'iPhone 14', basePrice: 6825 },
          { id: 'iphone-14-plus', name: 'iPhone 14 Plus', basePrice: 5850 },
          { id: 'iphone-13-pro-max', name: 'iPhone 13 Pro Max', basePrice: 7800 },
          { id: 'iphone-13-pro', name: 'iPhone 13 Pro', basePrice: 6825 },
          { id: 'iphone-13', name: 'iPhone 13', basePrice: 5460 },
          { id: 'iphone-13-mini', name: 'iPhone 13 mini', basePrice: 4500 },
        ],
      },
      {
        id: 'samsung',
        name: 'Samsung',
        logo: '📱',
        minSupportedModel: 'Galaxy S10 and newer',
        models: [
          { id: 'galaxy-s25-ultra', name: 'Galaxy S25 Ultra', basePrice: 15000 },
          { id: 'galaxy-s25-plus', name: 'Galaxy S25+', basePrice: 12450 },
          { id: 'galaxy-s25', name: 'Galaxy S25', basePrice: 10400 },
          { id: 'galaxy-s24-ultra', name: 'Galaxy S24 Ultra', basePrice: 11310 },
          { id: 'galaxy-s24-plus', name: 'Galaxy S24+', basePrice: 9360 },
          { id: 'galaxy-s24', name: 'Galaxy S24', basePrice: 7800 },
          { id: 'galaxy-s24-fe', name: 'Galaxy S24 FE', basePrice: 7020 },
          { id: 'galaxy-s23-ultra', name: 'Galaxy S23 Ultra', basePrice: 8775 },
          { id: 'galaxy-s23-plus', name: 'Galaxy S23+', basePrice: 7410 },
          { id: 'galaxy-s23', name: 'Galaxy S23', basePrice: 6240 },
          { id: 'galaxy-s23-fe', name: 'Galaxy S23 FE', basePrice: 5460 },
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
        ],
      },
      {
        id: 'google',
        name: 'Google',
        logo: '🔵',
        minSupportedModel: 'Pixel 6 and newer',
        models: [
          { id: 'pixel-10-pro', name: 'Pixel 10 Pro', basePrice: 10400 },
          { id: 'pixel-10', name: 'Pixel 10', basePrice: 8775 },
          { id: 'pixel-10a', name: 'Pixel 10a', basePrice: 6240 },
          { id: 'pixel-9-pro', name: 'Pixel 9 Pro', basePrice: 8775 },
          { id: 'pixel-9', name: 'Pixel 9', basePrice: 7410 },
          { id: 'pixel-8-pro', name: 'Pixel 8 Pro', basePrice: 8190 },
          { id: 'pixel-8', name: 'Pixel 8', basePrice: 6825 },
          { id: 'pixel-8a', name: 'Pixel 8a', basePrice: 5850 },
          { id: 'pixel-7-pro', name: 'Pixel 7 Pro', basePrice: 5850 },
          { id: 'pixel-7', name: 'Pixel 7', basePrice: 4875 },
          { id: 'pixel-7a', name: 'Pixel 7a', basePrice: 3900 },
          { id: 'pixel-6-pro', name: 'Pixel 6 Pro', basePrice: 4290 },
          { id: 'pixel-6', name: 'Pixel 6', basePrice: 3510 },
        ],
      },
      {
        id: 'xiaomi',
        name: 'Xiaomi',
        logo: '🟠',
        minSupportedModel: 'Mi 11 and newer',
        models: [
          { id: 'xiaomi-15-ultra', name: 'Xiaomi 15 Ultra', basePrice: 11700 },
          { id: 'xiaomi-15-pro', name: 'Xiaomi 15 Pro', basePrice: 9750 },
          { id: 'xiaomi-15', name: 'Xiaomi 15', basePrice: 7800 },
          { id: 'xiaomi-14-ultra', name: 'Xiaomi 14 Ultra', basePrice: 8775 },
          { id: 'xiaomi-14-pro', name: 'Xiaomi 14 Pro', basePrice: 7410 },
          { id: 'xiaomi-14', name: 'Xiaomi 14', basePrice: 6240 },
          { id: 'xiaomi-14t-pro', name: 'Xiaomi 14T Pro', basePrice: 6240 },
          { id: 'xiaomi-14t', name: 'Xiaomi 14T', basePrice: 5460 },
          { id: 'xiaomi-13-ultra', name: 'Xiaomi 13 Ultra', basePrice: 6825 },
          { id: 'xiaomi-13-pro', name: 'Xiaomi 13 Pro', basePrice: 5850 },
          { id: 'xiaomi-13', name: 'Xiaomi 13', basePrice: 4875 },
          { id: 'xiaomi-13t-pro', name: 'Xiaomi 13T Pro', basePrice: 4875 },
          { id: 'xiaomi-13t', name: 'Xiaomi 13T', basePrice: 3900 },
          { id: 'xiaomi-12-pro', name: 'Xiaomi 12 Pro', basePrice: 4290 },
          { id: 'xiaomi-12', name: 'Xiaomi 12', basePrice: 3510 },
          { id: 'mi-11-ultra', name: 'Mi 11 Ultra', basePrice: 3510 },
          { id: 'mi-11', name: 'Mi 11', basePrice: 2730 },
        ],
      },
      {
        id: 'oneplus',
        name: 'OnePlus',
        logo: '🔴',
        minSupportedModel: 'OnePlus 9 and newer',
        models: [
          { id: 'oneplus-13-pro', name: 'OnePlus 13 Pro', basePrice: 7800 },
          { id: 'oneplus-13', name: 'OnePlus 13', basePrice: 6240 },
          { id: 'oneplus-13r', name: 'OnePlus 13R', basePrice: 5200 },
          { id: 'oneplus-12', name: 'OnePlus 12', basePrice: 7800 },
          { id: 'oneplus-12r', name: 'OnePlus 12R', basePrice: 6240 },
          { id: 'oneplus-11', name: 'OnePlus 11', basePrice: 6240 },
          { id: 'oneplus-11r', name: 'OnePlus 11R', basePrice: 4875 },
          { id: 'oneplus-10-pro', name: 'OnePlus 10 Pro', basePrice: 4875 },
          { id: 'oneplus-10t', name: 'OnePlus 10T', basePrice: 4290 },
          { id: 'oneplus-9-pro', name: 'OnePlus 9 Pro', basePrice: 3510 },
          { id: 'oneplus-9', name: 'OnePlus 9', basePrice: 2925 },
        ],
      },
      {
        id: 'huawei',
        name: 'Huawei',
        logo: '🔶',
        minSupportedModel: 'P40 and newer',
        models: [
          { id: 'mate-70-pro', name: 'Mate 70 Pro', basePrice: 9750 },
          { id: 'p70-pro', name: 'P70 Pro', basePrice: 7800 },
          { id: 'mate-60-pro', name: 'Mate 60 Pro', basePrice: 7800 },
          { id: 'mate-60', name: 'Mate 60', basePrice: 6825 },
          { id: 'mate-50-pro', name: 'Mate 50 Pro', basePrice: 5850 },
          { id: 'p60-pro', name: 'P60 Pro', basePrice: 6825 },
          { id: 'p60', name: 'P60', basePrice: 5460 },
          { id: 'nova-12', name: 'nova 12', basePrice: 3510 },
          { id: 'p50-pro', name: 'P50 Pro', basePrice: 4290 },
          { id: 'p50', name: 'P50', basePrice: 3510 },
          { id: 'p40-pro', name: 'P40 Pro', basePrice: 2925 },
          { id: 'p40', name: 'P40', basePrice: 2340 },
        ],
      },
    ],
  },
  {
    id: 'tablets',
    name: 'Tablets',
    icon: tabletsImg,
    hasStorage: true,
    brands: [
      {
        id: 'apple-tablet',
        name: 'Apple',
        logo: '🍎',
        minSupportedModel: 'iPad Pro (2020) and newer',
        models: [
          { id: 'ipad-pro-13-m4', name: 'iPad Pro 13" M4', basePrice: 12675 },
          { id: 'ipad-pro-11-m4', name: 'iPad Pro 11" M4', basePrice: 10725 },
          { id: 'ipad-air-6', name: 'iPad Air (6th Gen)', basePrice: 7800 },
          { id: 'ipad-air-5', name: 'iPad Air (5th Gen)', basePrice: 6825 },
          { id: 'ipad-10', name: 'iPad (10th Gen)', basePrice: 5460 },
          { id: 'ipad-9', name: 'iPad (9th Gen)', basePrice: 3900 },
          { id: 'ipad-mini-6', name: 'iPad Mini 6', basePrice: 5850 },
          { id: 'ipad-mini-7', name: 'iPad Mini 7', basePrice: 6500 },
          // Unsupported older models
          { id: 'ipad-pro-12-9-2018', name: 'iPad Pro 12.9" (2018)', basePrice: 3500, supported: false, unsupportedMessage: 'We only accept iPad Pro (2020) and newer models' },
          { id: 'ipad-7', name: 'iPad (7th Gen)', basePrice: 2500, supported: false, unsupportedMessage: 'We only accept iPad (9th Gen) and newer' },
        ],
      },
      {
        id: 'samsung-tablet',
        name: 'Samsung',
        logo: '📱',
        minSupportedModel: 'Galaxy Tab S7 and newer',
        models: [
          { id: 'galaxy-tab-s10-ultra', name: 'Galaxy Tab S10 Ultra', basePrice: 11700 },
          { id: 'galaxy-tab-s10-plus', name: 'Galaxy Tab S10+', basePrice: 9750 },
          { id: 'galaxy-tab-s10', name: 'Galaxy Tab S10', basePrice: 7800 },
          { id: 'galaxy-tab-s8-plus', name: 'Galaxy Tab S8+', basePrice: 7020 },
          { id: 'galaxy-tab-s8', name: 'Galaxy Tab S8', basePrice: 5460 },
          // Unsupported older models
          { id: 'galaxy-tab-s6', name: 'Galaxy Tab S6', basePrice: 2500, supported: false, unsupportedMessage: 'We only accept Galaxy Tab S7 and newer models' },
        ],
      },
    ],
  },
  {
    id: 'laptops',
    name: 'Laptops',
    icon: laptopsImg,
    hasStorage: true,
    brands: [
      {
        id: 'apple-laptop',
        name: 'Apple',
        logo: '🍎',
        minSupportedModel: 'MacBook with M1 chip and newer',
        models: [
          { id: 'macbook-pro-16-m4-max', name: 'MacBook Pro 16" M4 Max', basePrice: 31200 },
          { id: 'macbook-pro-16-m4-pro', name: 'MacBook Pro 16" M4 Pro', basePrice: 25350 },
          { id: 'macbook-air-15-m4', name: 'MacBook Air 15" M4', basePrice: 14625 },
          { id: 'macbook-pro-14-m4-pro', name: 'MacBook Pro 14" M4 Pro', basePrice: 19500 },
          { id: 'macbook-pro-14-m4', name: 'MacBook Pro 14" M4', basePrice: 15600 },
          { id: 'macbook-air-15-m3', name: 'MacBook Air 15" M3', basePrice: 13650 },
          { id: 'macbook-air-13-m3', name: 'MacBook Air 13" M3', basePrice: 11700 },
          { id: 'macbook-pro-16-m2-max', name: 'MacBook Pro 16" M2 Max', basePrice: 21450 },
          { id: 'macbook-pro-16-m2-pro', name: 'MacBook Pro 16" M2 Pro', basePrice: 17550 },
          { id: 'macbook-air-15-m2', name: 'MacBook Air 15" M2', basePrice: 11700 },
          { id: 'macbook-air-m2', name: 'MacBook Air M2', basePrice: 9750 },
          { id: 'macbook-pro-14-m1-pro', name: 'MacBook Pro 14" M1 Pro', basePrice: 13650 },
          { id: 'macbook-pro-16-m1-pro', name: 'MacBook Pro 16" M1 Pro', basePrice: 15600 },
          { id: 'macbook-air-m1', name: 'MacBook Air M1', basePrice: 7800 },
          { id: 'macbook-pro-13-m1', name: 'MacBook Pro 13" M1', basePrice: 8775 },
          // Unsupported Intel models
          { id: 'macbook-pro-16-2019', name: 'MacBook Pro 16" (2019)', basePrice: 6000, supported: false, unsupportedMessage: 'We only accept MacBooks with M1 chip and newer' },
          { id: 'macbook-pro-13-2020-intel', name: 'MacBook Pro 13" (2020 Intel)', basePrice: 5000, supported: false, unsupportedMessage: 'We only accept MacBooks with M1 chip and newer' },
          { id: 'macbook-air-2020-intel', name: 'MacBook Air (2020 Intel)', basePrice: 4000, supported: false, unsupportedMessage: 'We only accept MacBooks with M1 chip and newer' },
        ],
      },
      {
        id: 'dell',
        name: 'Dell',
        logo: '🖥️',
        minSupportedModel: 'XPS (2021) and newer',
        models: [
          { id: 'xps-17-2025', name: 'XPS 17 (2025)', basePrice: 15600 },
          { id: 'xps-16-2025', name: 'XPS 16 (2025)', basePrice: 14625 },
          { id: 'xps-15-2025', name: 'XPS 15 (2025)', basePrice: 12675 },
          { id: 'xps-14-2025', name: 'XPS 14 (2025)', basePrice: 10725 },
          { id: 'xps-13-plus-2025', name: 'XPS 13 Plus (2025)', basePrice: 9750 },
          { id: 'xps-15-2024', name: 'XPS 15 (2024)', basePrice: 9750 },
          { id: 'xps-13-plus-2024', name: 'XPS 13 Plus (2024)', basePrice: 8190 },
          { id: 'xps-15-2023', name: 'XPS 15 (2023)', basePrice: 9750 },
          { id: 'xps-13-plus-2023', name: 'XPS 13 Plus (2023)', basePrice: 8190 },
          { id: 'xps-15-2022', name: 'XPS 15 (2022)', basePrice: 8190 },
          { id: 'xps-13-2022', name: 'XPS 13 (2022)', basePrice: 6825 },
          { id: 'xps-15-2021', name: 'XPS 15 (2021)', basePrice: 6825 },
          { id: 'xps-13-2021', name: 'XPS 13 (2021)', basePrice: 5460 },
          { id: 'inspiron-16-plus', name: 'Inspiron 16 Plus', basePrice: 5850 },
          { id: 'inspiron-15', name: 'Inspiron 15', basePrice: 4875 },
          // Unsupported older models
          { id: 'xps-15-2020', name: 'XPS 15 (2020)', basePrice: 4500, supported: false, unsupportedMessage: 'We only accept XPS (2021) and newer models' },
          { id: 'xps-13-2020', name: 'XPS 13 (2020)', basePrice: 3500, supported: false, unsupportedMessage: 'We only accept XPS (2021) and newer models' },
        ],
      },
      {
        id: 'lenovo',
        name: 'Lenovo',
        logo: '💼',
        minSupportedModel: 'ThinkPad (2021) and newer',
        models: [
          { id: 'thinkpad-x1-carbon-gen-13', name: 'ThinkPad X1 Carbon Gen 13', basePrice: 14625 },
          { id: 'thinkpad-t16-gen-5', name: 'ThinkPad T16 Gen 5', basePrice: 10725 },
          { id: 'thinkpad-x1-carbon-gen-12', name: 'ThinkPad X1 Carbon Gen 12', basePrice: 13650 },
          { id: 'thinkpad-x1-carbon-gen-11', name: 'ThinkPad X1 Carbon Gen 11', basePrice: 11700 },
          { id: 'thinkpad-x1-carbon-gen-10', name: 'ThinkPad X1 Carbon Gen 10', basePrice: 9750 },
          { id: 'thinkpad-x1-carbon-gen-9', name: 'ThinkPad X1 Carbon Gen 9', basePrice: 7800 },
          { id: 'thinkpad-t14s-gen-4', name: 'ThinkPad T14s Gen 4', basePrice: 9750 },
          { id: 'thinkpad-t14-gen-4', name: 'ThinkPad T14 Gen 4', basePrice: 7800 },
          { id: 'yoga-9i-gen-8', name: 'Yoga 9i Gen 8', basePrice: 10725 },
          { id: 'yoga-9i-gen-7', name: 'Yoga 9i Gen 7', basePrice: 8775 },
          // Unsupported older models
          { id: 'thinkpad-x1-carbon-gen-8', name: 'ThinkPad X1 Carbon Gen 8', basePrice: 5500, supported: false, unsupportedMessage: 'We only accept ThinkPad (2021) and newer models' },
        ],
      },
    ],
  },
  {
    id: 'gaming-consoles',
    name: 'Gaming Consoles',
    icon: gamingConsolesImg,
    hasStorage: false,
    brands: [
      {
        id: 'sony',
        name: 'Sony',
        logo: '🎮',
        minSupportedModel: 'PlayStation 4 Pro and newer',
        models: [
          { id: 'ps5-pro-2025', name: 'PlayStation 5 Pro (2025)', basePrice: 9750 },
          { id: 'ps5-slim', name: 'PlayStation 5 Slim', basePrice: 7800 },
          { id: 'ps5-pro', name: 'PlayStation 5 Pro', basePrice: 8775 },
          { id: 'ps5', name: 'PlayStation 5', basePrice: 6825 },
          { id: 'ps5-digital', name: 'PlayStation 5 Digital', basePrice: 5460 },
          { id: 'ps4-pro', name: 'PlayStation 4 Pro', basePrice: 2925 },
          { id: 'psvr2', name: 'PlayStation VR2', basePrice: 5460 },
          // Unsupported older models
          { id: 'ps4-slim', name: 'PlayStation 4 Slim', basePrice: 2000, supported: false, unsupportedMessage: 'We only accept PlayStation 4 Pro and newer models' },
          { id: 'ps4', name: 'PlayStation 4', basePrice: 1500, supported: false, unsupportedMessage: 'We only accept PlayStation 4 Pro and newer models' },
        ],
      },
      {
        id: 'microsoft',
        name: 'Microsoft',
        logo: '🟩',
        minSupportedModel: 'Xbox One X and newer',
        models: [
          { id: 'xbox-series-z', name: 'Xbox Series Z', basePrice: 7800 },
          { id: 'xbox-series-x-slim', name: 'Xbox Series X Slim', basePrice: 7020 },
          { id: 'xbox-one-x', name: 'Xbox One X', basePrice: 2730 },
          // Unsupported older models
          { id: 'xbox-one-s', name: 'Xbox One S', basePrice: 2000, supported: false, unsupportedMessage: 'We only accept Xbox One X and newer models' },
          { id: 'xbox-one', name: 'Xbox One', basePrice: 1500, supported: false, unsupportedMessage: 'We only accept Xbox One X and newer models' },
        ],
      },
      {
        id: 'nintendo',
        name: 'Nintendo',
        logo: '🔴',
        models: [
          { id: 'switch-2', name: 'Nintendo Switch 2', basePrice: 5460 },
          { id: 'switch-oled-pro', name: 'Nintendo Switch OLED Pro', basePrice: 4875 },
          { id: 'switch-oled', name: 'Nintendo Switch OLED', basePrice: 4290 },
          { id: 'switch', name: 'Nintendo Switch', basePrice: 3120 },
          { id: 'switch-lite', name: 'Nintendo Switch Lite', basePrice: 1950 },
        ],
      },
      {
        id: 'valve',
        name: 'Valve',
        logo: '🎲',
        models: [
          { id: 'steam-deck-2-1tb', name: 'Steam Deck 2 1TB', basePrice: 8775 },
          { id: 'steam-deck-2-512', name: 'Steam Deck 2 512GB', basePrice: 7800 },
          { id: 'steam-deck-512', name: 'Steam Deck 512GB', basePrice: 5850 },
          { id: 'steam-deck-256', name: 'Steam Deck 256GB', basePrice: 4875 },
          { id: 'steam-deck-64', name: 'Steam Deck 64GB', basePrice: 3510 },
        ],
      },
    ],
  },
  {
    id: 'headphones',
    name: 'Headphones',
    icon: headphonesImg,
    hasStorage: false,
    brands: [
      {
        id: 'apple-audio',
        name: 'Apple',
        logo: '🍎',
        minSupportedModel: 'AirPods (3rd Gen) and newer',
        models: [
          { id: 'airpods-pro-3', name: 'AirPods Pro 3', basePrice: 2730 },
          { id: 'airpods-5-anc', name: 'AirPods 5 (ANC)', basePrice: 2340 },
          { id: 'airpods-4-anc', name: 'AirPods 4 (ANC)', basePrice: 1950 },
          { id: 'airpods-4', name: 'AirPods 4', basePrice: 1560 },
          { id: 'airpods-3', name: 'AirPods (3rd Gen)', basePrice: 1365 },
          // Unsupported older models
          { id: 'airpods-2', name: 'AirPods (2nd Gen)', basePrice: 800, supported: false, unsupportedMessage: 'We only accept AirPods (3rd Gen) and newer' },
          { id: 'airpods-1', name: 'AirPods (1st Gen)', basePrice: 500, supported: false, unsupportedMessage: 'We only accept AirPods (3rd Gen) and newer' },
        ],
      },
      {
        id: 'sony-audio',
        name: 'Sony',
        logo: '🎵',
        minSupportedModel: 'WH-1000XM4 and newer',
        models: [
          { id: 'wh-1000xm6', name: 'WH-1000XM6', basePrice: 3900 },
          { id: 'wf-1000xm6', name: 'WF-1000XM6', basePrice: 2925 },
          { id: 'wh-1000xm5', name: 'WH-1000XM5', basePrice: 3510 },
          { id: 'wh-1000xm4', name: 'WH-1000XM4', basePrice: 2730 },
          { id: 'wf-1000xm5', name: 'WF-1000XM5', basePrice: 2535 },
          // Unsupported older models
          { id: 'wh-1000xm3', name: 'WH-1000XM3', basePrice: 1500, supported: false, unsupportedMessage: 'We only accept WH-1000XM4 and newer models' },
          { id: 'wf-1000xm3', name: 'WF-1000XM3', basePrice: 1000, supported: false, unsupportedMessage: 'We only accept WF-1000XM4 and newer models' },
        ],
      },
      {
        id: 'bose',
        name: 'Bose',
        logo: '🔊',
        minSupportedModel: 'QuietComfort 45 and newer',
        models: [
          { id: 'qc-2-headphones', name: 'QuietComfort 2 Headphones', basePrice: 4290 },
          { id: 'qc-2-earbuds', name: 'QuietComfort 2 Earbuds', basePrice: 3510 },
          { id: 'qc-ultra-headphones', name: 'QuietComfort Ultra Headphones', basePrice: 4290 },
          { id: 'qc-headphones', name: 'QuietComfort Headphones', basePrice: 3510 },
          { id: 'qc-ultra-earbuds', name: 'QuietComfort Ultra Earbuds', basePrice: 2925 },
          // Unsupported older models
          { id: 'qc-35-ii', name: 'QuietComfort 35 II', basePrice: 2000, supported: false, unsupportedMessage: 'We only accept QuietComfort 45 and newer models' },
          { id: 'qc-earbuds', name: 'QuietComfort Earbuds', basePrice: 1500, supported: false, unsupportedMessage: 'We only accept QuietComfort Earbuds II and newer' },
        ],
      },
      {
        id: 'beats',
        name: 'Beats',
        logo: '🅱️',
        models: [
          { id: 'beats-studio-4', name: 'Beats Studio 4', basePrice: 200 },
          { id: 'beats-fit-4', name: 'Beats Fit 4', basePrice: 120 },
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
    icon: camerasImg,
    hasStorage: false,
    brands: [
      {
        id: 'sony-camera',
        name: 'Sony',
        logo: '📸',
        models: [
          { id: 'a9-iii', name: 'Alpha 9 III', basePrice: 39000 },
          { id: 'a7-v', name: 'Alpha 7 V', basePrice: 27300 },
          { id: 'zv-e10', name: 'ZV-E10', basePrice: 7800 },
        ],
      },
      {
        id: 'canon',
        name: 'Canon',
        logo: '📷',
        models: [
          { id: 'eos-r8', name: 'EOS R8', basePrice: 15600 },
          { id: 'eos-r50', name: 'EOS R50', basePrice: 9750 },
        ],
      },
      {
        id: 'nikon',
        name: 'Nikon',
        logo: '📷',
        models: [
          { id: 'z9-ii', name: 'Z9 II', basePrice: 39000 },
          { id: 'z6-iii', name: 'Z6 III', basePrice: 21450 },
        ],
      },
      {
        id: 'fujifilm',
        name: 'Fujifilm',
        logo: '🎞️',
        models: [
          { id: 'x-t6', name: 'X-T6', basePrice: 17550 },
          { id: 'x-s20', name: 'X-S20', basePrice: 13650 },
        ],
      },
      {
        id: 'gopro',
        name: 'GoPro',
        logo: '🏔️',
        minSupportedModel: 'HERO10 and newer',
        models: [
          { id: 'hero-14', name: 'HERO14 Black', basePrice: 5460 },
          { id: 'hero-13-silver', name: 'HERO13 Silver', basePrice: 4290 },
          { id: 'hero-13', name: 'HERO13 Black', basePrice: 4875 },
          { id: 'hero-10', name: 'HERO10 Black', basePrice: 1950 },
          // Unsupported older models
          { id: 'hero-9', name: 'HERO9 Black', basePrice: 1500, supported: false, unsupportedMessage: 'We only accept HERO10 and newer models' },
          { id: 'hero-8', name: 'HERO8 Black', basePrice: 1000, supported: false, unsupportedMessage: 'We only accept HERO10 and newer models' },
        ],
      },
    ],
  },
  {
    id: 'smartwatches',
    name: 'Smartwatches',
    icon: smartwatchesImg,
    hasStorage: false,
    brands: [
      {
        id: 'apple-watch',
        name: 'Apple',
        logo: '🍎',
        minSupportedModel: 'Apple Watch Series 7 and newer',
        models: [
          { id: 'watch-ultra-3', name: 'Apple Watch Ultra 3', basePrice: 9750 },
          { id: 'watch-series-11', name: 'Apple Watch Series 11', basePrice: 6240 },
          { id: 'watch-se-3', name: 'Apple Watch SE 3', basePrice: 3510 },
          { id: 'watch-se-2', name: 'Apple Watch SE 2', basePrice: 2730 },
          { id: 'watch-series-6', name: 'Apple Watch Series 6', basePrice: 2200, supported: false, unsupportedMessage: 'We only accept Apple Watch Series 7 and newer' },
          { id: 'watch-series-5', name: 'Apple Watch Series 5', basePrice: 1800, supported: false, unsupportedMessage: 'We only accept Apple Watch Series 7 and newer' },
          { id: 'watch-se', name: 'Apple Watch SE', basePrice: 1500, supported: false, unsupportedMessage: 'We only accept Apple Watch SE 2 and newer' },
        ],
      },
      {
        id: 'samsung-watch',
        name: 'Samsung',
        logo: '⌚',
        minSupportedModel: 'Galaxy Watch 4 and newer',
        models: [
          { id: 'galaxy-watch-8', name: 'Galaxy Watch 8', basePrice: 220 },
          { id: 'galaxy-watch-8-classic', name: 'Galaxy Watch 8 Classic', basePrice: 260 },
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
          { id: 'fenix-9', name: 'Fenix 9', basePrice: 9750 },
          { id: 'epix-3-pro', name: 'Epix Pro (Gen 3)', basePrice: 9750 },
          { id: 'forerunner-965', name: 'Forerunner 965', basePrice: 5850 },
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

export const colorOptions: ColorOption[] = [
  { id: 'black', name: 'Negru', hex: '#000000' },
  { id: 'white', name: 'Alb', hex: '#FFFFFF' },
  { id: 'silver', name: 'Argintiu', hex: '#C0C0C0' },
  { id: 'gold', name: 'Auriu', hex: '#FFD700' },
  { id: 'rose-gold', name: 'Roz Auriu', hex: '#B76E79' },
  { id: 'blue', name: 'Albastru', hex: '#0066CC' },
  { id: 'red', name: 'Roșu', hex: '#CC0000' },
  { id: 'green', name: 'Verde', hex: '#228B22' },
  { id: 'purple', name: 'Violet', hex: '#800080' },
  { id: 'space-gray', name: 'Gri Spațial', hex: '#4A4A4A' },
  { id: 'midnight', name: 'Midnight', hex: '#1C1C1E' },
  { id: 'starlight', name: 'Starlight', hex: '#F5F5DC' },
  { id: 'other', name: 'Altă culoare', hex: '#808080' },
];

export const conditionOptions: ConditionOption[] = [
  {
    id: 'like-new',
    label: 'Ca Nou',
    description: 'Stare perfectă, fără zgârieturi sau semne de utilizare',
    priceModifier: 1.0,
  },
  {
    id: 'excellent',
    label: 'Excelent',
    description: 'Semne minore de utilizare, fără zgârieturi vizibile',
    priceModifier: 0.9,
  },
  {
    id: 'good',
    label: 'Bun',
    description: 'Zgârieturi ușoare, complet funcțional',
    priceModifier: 0.75,
  },
  {
    id: 'fair',
    label: 'Acceptabil',
    description: 'Zgârieturi/lovituri vizibile, complet funcțional',
    priceModifier: 0.55,
  },
  {
    id: 'poor',
    label: 'Slab',
    description: 'Uzură avansată, ecran crăpat sau probleme',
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
