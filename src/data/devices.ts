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
import djiLogo from '@/assets/brands/dji.png';
import insta360Logo from '@/assets/brands/insta360.png';
import hpLogo from '@/assets/brands/hp.png';
import asusLogo from '@/assets/brands/asus.png';
import jblLogo from '@/assets/brands/jbl.png';
import sennheiserLogo from '@/assets/brands/sennheiser.png';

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
  'dji': djiLogo,
  'insta360': insta360Logo,
  'hp': hpLogo,
  'asus': asusLogo,
  'jbl': jblLogo,
  'sennheiser': sennheiserLogo,
};

// Get brand logo (returns logo path or null for text fallback)
export const getBrandLogo = (brandId: string): string | null => {
  return brandLogos[brandId] || null;
};

export const deviceCategories: DeviceCategory[] = [
  {
    id: 'smartphones',
    name: 'Telefoane',
    icon: smartphonesImg,
    hasStorage: true,
    brands: [
      {
        id: 'apple',
        name: 'Apple',
        logo: '🍎',
        minSupportedModel: 'iPhone 13 and newer',
        models: [
          { id: 'iphone-17-pro-max', name: 'iPhone 17 Pro Max', basePrice: 20700 },
          { id: 'iphone-17-pro', name: 'iPhone 17 Pro', basePrice: 18000 },
          { id: 'iphone-17', name: 'iPhone 17', basePrice: 14400 },
          { id: 'iphone-17-plus', name: 'iPhone 17 Plus', basePrice: 13200 },
          { id: 'iphone-17-air', name: 'iPhone 17 Air', basePrice: 13500 },
          { id: 'iphone-16-pro-max', name: 'iPhone 16 Pro Max', basePrice: 18000 },
          { id: 'iphone-16-pro', name: 'iPhone 16 Pro', basePrice: 16200 },
          { id: 'iphone-16-plus', name: 'iPhone 16 Plus', basePrice: 13950 },
          { id: 'iphone-16', name: 'iPhone 16', basePrice: 12600 },
          { id: 'iphone-16e', name: 'iPhone 16e', basePrice: 7200 },
          { id: 'iphone-15-pro-max', name: 'iPhone 15 Pro Max', basePrice: 15750 },
          { id: 'iphone-15-pro', name: 'iPhone 15 Pro', basePrice: 13950 },
          { id: 'iphone-15', name: 'iPhone 15', basePrice: 10350 },
          { id: 'iphone-15-plus', name: 'iPhone 15 Plus', basePrice: 11700 },
          { id: 'iphone-14-pro-max', name: 'iPhone 14 Pro Max', basePrice: 12600 },
          { id: 'iphone-14-pro', name: 'iPhone 14 Pro', basePrice: 11250 },
          { id: 'iphone-14', name: 'iPhone 14', basePrice: 8550 },
          { id: 'iphone-14-plus', name: 'iPhone 14 Plus', basePrice: 9450 },
          { id: 'iphone-13-pro-max', name: 'iPhone 13 Pro Max', basePrice: 7800 },
          { id: 'iphone-13-pro', name: 'iPhone 13 Pro', basePrice: 6825 },
          { id: 'iphone-13', name: 'iPhone 13', basePrice: 6300 },
          { id: 'iphone-13-mini', name: 'iPhone 13 mini', basePrice: 3600 },
        ],
      },
      {
        id: 'samsung',
        name: 'Samsung',
        logo: '📱',
        minSupportedModel: 'Galaxy S10 and newer',
        models: [
          { id: 'galaxy-s25-ultra', name: 'Galaxy S25 Ultra', basePrice: 14550 },
          { id: 'galaxy-s25-plus', name: 'Galaxy S25+', basePrice: 12450 },
          { id: 'galaxy-s25', name: 'Galaxy S25', basePrice: 10350 },
          { id: 'galaxy-s24-ultra', name: 'Galaxy S24 Ultra', basePrice: 12600 },
          { id: 'galaxy-s24-plus', name: 'Galaxy S24+', basePrice: 9360 },
          { id: 'galaxy-s24', name: 'Galaxy S24', basePrice: 9000 },
          { id: 'galaxy-s24-fe', name: 'Galaxy S24 FE', basePrice: 7020 },
          { id: 'galaxy-s23-ultra', name: 'Galaxy S23 Ultra', basePrice: 9900 },
          { id: 'galaxy-s23-plus', name: 'Galaxy S23+', basePrice: 7410 },
          { id: 'galaxy-s23', name: 'Galaxy S23', basePrice: 7200 },
          { id: 'galaxy-s23-fe', name: 'Galaxy S23 FE', basePrice: 5460 },
          { id: 'galaxy-s22-ultra', name: 'Galaxy S22 Ultra', basePrice: 7650 },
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
          { id: 'galaxy-z-fold-5', name: 'Galaxy Z Fold 5', basePrice: 16200 },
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
          { id: 'pixel-9-pro', name: 'Pixel 9 Pro', basePrice: 13050 },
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
          { id: 'xiaomi-14-ultra', name: 'Xiaomi 14 Ultra', basePrice: 11250 },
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
          { id: 'oneplus-12', name: 'OnePlus 12', basePrice: 7650 },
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
    name: 'Tablete',
    icon: tabletsImg,
    hasStorage: true,
    brands: [
      {
        id: 'apple-tablet',
        name: 'Apple',
        logo: '🍎',
        models: [
          { id: 'ipad-pro-13-m4', name: 'iPad Pro 13" M4', basePrice: 18000 },
          { id: 'ipad-pro-11-m4', name: 'iPad Pro 11" M4', basePrice: 15000 },
          { id: 'ipad-pro-12-9-m2', name: 'iPad Pro 12.9" M2', basePrice: 13500 },
          { id: 'ipad-pro-11-m2', name: 'iPad Pro 11" M2', basePrice: 11000 },
          { id: 'ipad-pro-12-9-m1', name: 'iPad Pro 12.9" M1', basePrice: 10500 },
          { id: 'ipad-pro-11-m1', name: 'iPad Pro 11" M1', basePrice: 8500 },
          { id: 'ipad-air-7-m3', name: 'iPad Air 7 (M3)', basePrice: 10500 },
          { id: 'ipad-air-6-m2', name: 'iPad Air 6 (M2)', basePrice: 9000 },
          { id: 'ipad-air-5', name: 'iPad Air 5 (M1)', basePrice: 7000 },
          { id: 'ipad-air-4', name: 'iPad Air 4', basePrice: 5500 },
          { id: 'ipad-11', name: 'iPad (11th Gen, A16)', basePrice: 6000 },
          { id: 'ipad-10', name: 'iPad (10th Gen)', basePrice: 5000 },
          { id: 'ipad-9', name: 'iPad (9th Gen)', basePrice: 3500 },
          { id: 'ipad-mini-7', name: 'iPad Mini 7 (A17)', basePrice: 7500 },
          { id: 'ipad-mini-6', name: 'iPad Mini 6', basePrice: 5500 },
        ],
      },
      {
        id: 'samsung-tablet',
        name: 'Samsung',
        logo: '📱',
        models: [
          { id: 'galaxy-tab-s10-ultra', name: 'Galaxy Tab S10 Ultra', basePrice: 16000 },
          { id: 'galaxy-tab-s10-plus', name: 'Galaxy Tab S10+', basePrice: 12500 },
          { id: 'galaxy-tab-s10', name: 'Galaxy Tab S10', basePrice: 9500 },
          { id: 'galaxy-tab-s10-fe-plus', name: 'Galaxy Tab S10 FE+', basePrice: 8500 },
          { id: 'galaxy-tab-s10-fe', name: 'Galaxy Tab S10 FE', basePrice: 6500 },
          { id: 'galaxy-tab-s9-ultra', name: 'Galaxy Tab S9 Ultra', basePrice: 13000 },
          { id: 'galaxy-tab-s9-plus', name: 'Galaxy Tab S9+', basePrice: 10000 },
          { id: 'galaxy-tab-s9', name: 'Galaxy Tab S9', basePrice: 8000 },
          { id: 'galaxy-tab-s9-fe', name: 'Galaxy Tab S9 FE', basePrice: 5500 },
          { id: 'galaxy-tab-s8-ultra', name: 'Galaxy Tab S8 Ultra', basePrice: 9000 },
          { id: 'galaxy-tab-s8-plus', name: 'Galaxy Tab S8+', basePrice: 7000 },
          { id: 'galaxy-tab-s8', name: 'Galaxy Tab S8', basePrice: 5500 },
          { id: 'galaxy-tab-a9-plus', name: 'Galaxy Tab A9+', basePrice: 3000 },
          { id: 'galaxy-tab-a9', name: 'Galaxy Tab A9', basePrice: 2200 },
        ],
      },
      {
        id: 'xiaomi',
        name: 'Xiaomi',
        logo: '🟠',
        models: [
          { id: 'pad-7-pro', name: 'Xiaomi Pad 7 Pro', basePrice: 7500 },
          { id: 'pad-7', name: 'Xiaomi Pad 7', basePrice: 5500 },
          { id: 'pad-6-pro', name: 'Xiaomi Pad 6 Pro', basePrice: 5000 },
          { id: 'pad-6', name: 'Xiaomi Pad 6', basePrice: 4000 },
          { id: 'redmi-pad-pro', name: 'Redmi Pad Pro', basePrice: 3500 },
          { id: 'redmi-pad-se', name: 'Redmi Pad SE', basePrice: 2200 },
        ],
      },
      {
        id: 'huawei',
        name: 'Huawei',
        logo: '🔶',
        models: [
          { id: 'matepad-pro-13-2', name: 'MatePad Pro 13.2"', basePrice: 9500 },
          { id: 'matepad-pro-12-6', name: 'MatePad Pro 12.6"', basePrice: 7500 },
          { id: 'matepad-pro-11', name: 'MatePad Pro 11"', basePrice: 6000 },
          { id: 'matepad-11-5-s', name: 'MatePad 11.5" S', basePrice: 4500 },
          { id: 'matepad-11', name: 'MatePad 11', basePrice: 3500 },
        ],
      },
      {
        id: 'lenovo',
        name: 'Lenovo',
        logo: '💼',
        models: [
          { id: 'tab-extreme', name: 'Tab Extreme', basePrice: 8500 },
          { id: 'tab-p12-pro', name: 'Tab P12 Pro', basePrice: 5500 },
          { id: 'tab-p11-pro-gen-2', name: 'Tab P11 Pro Gen 2', basePrice: 4000 },
          { id: 'tab-m11', name: 'Tab M11', basePrice: 2500 },
          { id: 'tab-m10-plus', name: 'Tab M10 Plus', basePrice: 2000 },
        ],
      },
    ],
  },
  {
    id: 'laptops',
    name: 'Laptopuri',
    icon: laptopsImg,
    hasStorage: true,
    brands: [
      {
        id: 'apple-laptop',
        name: 'Apple',
        logo: '🍎',
        models: [
          { id: 'macbook-pro-16-m4-max', name: 'MacBook Pro 16" M4 Max', basePrice: 42000 },
          { id: 'macbook-pro-16-m4-pro', name: 'MacBook Pro 16" M4 Pro', basePrice: 32000 },
          { id: 'macbook-pro-14-m4-max', name: 'MacBook Pro 14" M4 Max', basePrice: 35000 },
          { id: 'macbook-pro-14-m4-pro', name: 'MacBook Pro 14" M4 Pro', basePrice: 25000 },
          { id: 'macbook-pro-14-m4', name: 'MacBook Pro 14" M4', basePrice: 18500 },
          { id: 'macbook-air-15-m4', name: 'MacBook Air 15" M4', basePrice: 17000 },
          { id: 'macbook-air-13-m4', name: 'MacBook Air 13" M4', basePrice: 14500 },
          { id: 'macbook-air-15-m3', name: 'MacBook Air 15" M3', basePrice: 14000 },
          { id: 'macbook-air-13-m3', name: 'MacBook Air 13" M3', basePrice: 12000 },
          { id: 'macbook-pro-16-m3-max', name: 'MacBook Pro 16" M3 Max', basePrice: 32000 },
          { id: 'macbook-pro-14-m3-pro', name: 'MacBook Pro 14" M3 Pro', basePrice: 19000 },
          { id: 'macbook-pro-14-m3', name: 'MacBook Pro 14" M3', basePrice: 14500 },
          { id: 'macbook-pro-16-m2-max', name: 'MacBook Pro 16" M2 Max', basePrice: 22000 },
          { id: 'macbook-pro-16-m2-pro', name: 'MacBook Pro 16" M2 Pro', basePrice: 18000 },
          { id: 'macbook-pro-14-m2-pro', name: 'MacBook Pro 14" M2 Pro', basePrice: 14500 },
          { id: 'macbook-air-15-m2', name: 'MacBook Air 15" M2', basePrice: 11000 },
          { id: 'macbook-air-13-m2', name: 'MacBook Air 13" M2', basePrice: 9500 },
          { id: 'macbook-pro-14-m1-pro', name: 'MacBook Pro 14" M1 Pro', basePrice: 13000 },
          { id: 'macbook-pro-16-m1-pro', name: 'MacBook Pro 16" M1 Pro', basePrice: 15500 },
          { id: 'macbook-air-m1', name: 'MacBook Air M1', basePrice: 7500 },
          { id: 'macbook-pro-13-m1', name: 'MacBook Pro 13" M1', basePrice: 8500 },
        ],
      },
      {
        id: 'dell',
        name: 'Dell',
        logo: '🖥️',
        models: [
          { id: 'xps-16-2024', name: 'XPS 16 (2024)', basePrice: 17500 },
          { id: 'xps-15-2024', name: 'XPS 15 (2024)', basePrice: 14000 },
          { id: 'xps-14-2024', name: 'XPS 14 (2024)', basePrice: 12000 },
          { id: 'xps-13-plus-2024', name: 'XPS 13 Plus (2024)', basePrice: 10000 },
          { id: 'xps-15-2023', name: 'XPS 15 (2023)', basePrice: 11000 },
          { id: 'xps-13-2023', name: 'XPS 13 (2023)', basePrice: 8000 },
          { id: 'xps-15-2022', name: 'XPS 15 (2022)', basePrice: 8500 },
          { id: 'xps-13-2022', name: 'XPS 13 (2022)', basePrice: 6500 },
          { id: 'inspiron-16-plus', name: 'Inspiron 16 Plus', basePrice: 6500 },
          { id: 'inspiron-15', name: 'Inspiron 15', basePrice: 4500 },
          { id: 'inspiron-14', name: 'Inspiron 14', basePrice: 4000 },
          { id: 'latitude-9450', name: 'Latitude 9450', basePrice: 13000 },
          { id: 'latitude-7450', name: 'Latitude 7450', basePrice: 9000 },
          { id: 'alienware-m18', name: 'Alienware m18', basePrice: 22000 },
          { id: 'alienware-m16', name: 'Alienware m16', basePrice: 16000 },
        ],
      },
      {
        id: 'lenovo',
        name: 'Lenovo',
        logo: '💼',
        models: [
          { id: 'thinkpad-x1-carbon-gen-13', name: 'ThinkPad X1 Carbon Gen 13', basePrice: 15500 },
          { id: 'thinkpad-x1-carbon-gen-12', name: 'ThinkPad X1 Carbon Gen 12', basePrice: 13000 },
          { id: 'thinkpad-x1-carbon-gen-11', name: 'ThinkPad X1 Carbon Gen 11', basePrice: 10500 },
          { id: 'thinkpad-x1-yoga-gen-8', name: 'ThinkPad X1 Yoga Gen 8', basePrice: 11000 },
          { id: 'thinkpad-t14s-gen-5', name: 'ThinkPad T14s Gen 5', basePrice: 10000 },
          { id: 'thinkpad-t14-gen-5', name: 'ThinkPad T14 Gen 5', basePrice: 8500 },
          { id: 'thinkpad-p1-gen-7', name: 'ThinkPad P1 Gen 7', basePrice: 19000 },
          { id: 'yoga-9i-gen-9', name: 'Yoga 9i Gen 9', basePrice: 11500 },
          { id: 'yoga-7i-gen-9', name: 'Yoga 7i Gen 9', basePrice: 8500 },
          { id: 'yoga-slim-7', name: 'Yoga Slim 7', basePrice: 7000 },
          { id: 'legion-pro-7i', name: 'Legion Pro 7i', basePrice: 22000 },
          { id: 'legion-pro-5i', name: 'Legion Pro 5i', basePrice: 14500 },
          { id: 'legion-slim-5', name: 'Legion Slim 5', basePrice: 11000 },
          { id: 'ideapad-pro-5', name: 'IdeaPad Pro 5', basePrice: 7500 },
          { id: 'ideapad-slim-5', name: 'IdeaPad Slim 5', basePrice: 5500 },
        ],
      },
      {
        id: 'hp',
        name: 'HP',
        logo: '💻',
        models: [
          { id: 'spectre-x360-16', name: 'Spectre x360 16"', basePrice: 14000 },
          { id: 'spectre-x360-14', name: 'Spectre x360 14"', basePrice: 11500 },
          { id: 'envy-x360-15', name: 'Envy x360 15"', basePrice: 7500 },
          { id: 'envy-16', name: 'Envy 16', basePrice: 9000 },
          { id: 'pavilion-15', name: 'Pavilion 15', basePrice: 4500 },
          { id: 'omen-17', name: 'OMEN 17', basePrice: 17500 },
          { id: 'omen-16', name: 'OMEN 16', basePrice: 13000 },
          { id: 'victus-16', name: 'Victus 16', basePrice: 9000 },
          { id: 'elitebook-1040-g11', name: 'EliteBook 1040 G11', basePrice: 13500 },
          { id: 'zbook-firefly-16', name: 'ZBook Firefly 16', basePrice: 12000 },
        ],
      },
      {
        id: 'asus',
        name: 'Asus',
        logo: '🎯',
        models: [
          { id: 'zenbook-pro-16x-oled', name: 'Zenbook Pro 16X OLED', basePrice: 17000 },
          { id: 'zenbook-14-oled', name: 'Zenbook 14 OLED', basePrice: 9500 },
          { id: 'zenbook-duo-2024', name: 'Zenbook Duo (2024)', basePrice: 14500 },
          { id: 'rog-zephyrus-g16', name: 'ROG Zephyrus G16', basePrice: 19000 },
          { id: 'rog-zephyrus-g14', name: 'ROG Zephyrus G14', basePrice: 16000 },
          { id: 'rog-strix-scar-18', name: 'ROG Strix SCAR 18', basePrice: 28000 },
          { id: 'rog-strix-g16', name: 'ROG Strix G16', basePrice: 14500 },
          { id: 'tuf-gaming-a15', name: 'TUF Gaming A15', basePrice: 8500 },
          { id: 'vivobook-pro-15-oled', name: 'Vivobook Pro 15 OLED', basePrice: 7500 },
          { id: 'vivobook-15', name: 'Vivobook 15', basePrice: 4500 },
        ],
      },
      {
        id: 'microsoft',
        name: 'Microsoft',
        logo: '🟦',
        models: [
          { id: 'surface-laptop-7-15', name: 'Surface Laptop 7 (15")', basePrice: 14500 },
          { id: 'surface-laptop-7-13', name: 'Surface Laptop 7 (13.8")', basePrice: 12000 },
          { id: 'surface-pro-11', name: 'Surface Pro 11', basePrice: 13000 },
          { id: 'surface-laptop-studio-2', name: 'Surface Laptop Studio 2', basePrice: 18000 },
          { id: 'surface-laptop-go-3', name: 'Surface Laptop Go 3', basePrice: 6500 },
          { id: 'surface-laptop-5-15', name: 'Surface Laptop 5 (15")', basePrice: 9500 },
          { id: 'surface-laptop-5-13', name: 'Surface Laptop 5 (13.5")', basePrice: 7500 },
        ],
      },
    ],
  },
  {
    id: 'gaming-consoles',
    name: 'Console de Jocuri',
    icon: gamingConsolesImg,
    hasStorage: false,
    brands: [
      {
        id: 'sony',
        name: 'Sony',
        logo: '🎮',
        models: [
          { id: 'ps5-pro', name: 'PlayStation 5 Pro', basePrice: 11000 },
          { id: 'ps5-slim-disc', name: 'PlayStation 5 Slim (cu disc)', basePrice: 8500 },
          { id: 'ps5-slim-digital', name: 'PlayStation 5 Slim Digital', basePrice: 7500 },
          { id: 'ps5-disc', name: 'PlayStation 5 (cu disc)', basePrice: 7500 },
          { id: 'ps5-digital', name: 'PlayStation 5 Digital', basePrice: 6500 },
          { id: 'ps4-pro', name: 'PlayStation 4 Pro', basePrice: 3500 },
          { id: 'ps4-slim', name: 'PlayStation 4 Slim', basePrice: 2500 },
          { id: 'psvr2', name: 'PlayStation VR2', basePrice: 5500 },
          { id: 'psvr1', name: 'PlayStation VR', basePrice: 1800 },
          { id: 'ps-portal', name: 'PlayStation Portal', basePrice: 3000 },
        ],
      },
      {
        id: 'microsoft',
        name: 'Microsoft',
        logo: '🟩',
        models: [
          { id: 'xbox-series-x', name: 'Xbox Series X', basePrice: 8000 },
          { id: 'xbox-series-x-2tb', name: 'Xbox Series X 2TB Galaxy', basePrice: 10000 },
          { id: 'xbox-series-s', name: 'Xbox Series S', basePrice: 4500 },
          { id: 'xbox-series-s-1tb', name: 'Xbox Series S 1TB', basePrice: 5500 },
          { id: 'xbox-one-x', name: 'Xbox One X', basePrice: 3000 },
          { id: 'xbox-one-s', name: 'Xbox One S', basePrice: 2200 },
        ],
      },
      {
        id: 'nintendo',
        name: 'Nintendo',
        logo: '🔴',
        models: [
          { id: 'switch-2', name: 'Nintendo Switch 2', basePrice: 7500 },
          { id: 'switch-oled', name: 'Nintendo Switch OLED', basePrice: 4500 },
          { id: 'switch-v2', name: 'Nintendo Switch (V2)', basePrice: 3200 },
          { id: 'switch-v1', name: 'Nintendo Switch (V1)', basePrice: 2500 },
          { id: 'switch-lite', name: 'Nintendo Switch Lite', basePrice: 2200 },
        ],
      },
      {
        id: 'valve',
        name: 'Valve',
        logo: '🎲',
        models: [
          { id: 'steam-deck-oled-1tb', name: 'Steam Deck OLED 1TB', basePrice: 9900 },
          { id: 'steam-deck-oled-512', name: 'Steam Deck OLED 512GB', basePrice: 9900 },
          { id: 'steam-deck-512', name: 'Steam Deck LCD 512GB', basePrice: 6500 },
          { id: 'steam-deck-256', name: 'Steam Deck LCD 256GB', basePrice: 5500 },
          { id: 'steam-deck-64', name: 'Steam Deck LCD 64GB', basePrice: 4500 },
        ],
      },
      {
        id: 'asus',
        name: 'Asus',
        logo: '🎯',
        models: [
          { id: 'rog-ally-x', name: 'ROG Ally X', basePrice: 11500 },
          { id: 'rog-ally-z1-extreme', name: 'ROG Ally (Z1 Extreme)', basePrice: 8500 },
          { id: 'rog-ally-z1', name: 'ROG Ally (Z1)', basePrice: 6500 },
        ],
      },
    ],
  },
  {
    id: 'headphones',
    name: 'Căști & Audio',
    icon: headphonesImg,
    hasStorage: false,
    brands: [
      {
        id: 'apple-audio',
        name: 'Apple',
        logo: '🍎',
        models: [
          { id: 'airpods-max-usbc', name: 'AirPods Max (USB-C)', basePrice: 7500 },
          { id: 'airpods-max-lightning', name: 'AirPods Max (Lightning)', basePrice: 5500 },
          { id: 'airpods-pro-2-usbc', name: 'AirPods Pro 2 (USB-C)', basePrice: 3600 },
          { id: 'airpods-pro-2', name: 'AirPods Pro 2 (Lightning)', basePrice: 3600 },
          { id: 'airpods-pro-1', name: 'AirPods Pro (1st Gen)', basePrice: 1500 },
          { id: 'airpods-4-anc', name: 'AirPods 4 (cu ANC)', basePrice: 2200 },
          { id: 'airpods-4', name: 'AirPods 4', basePrice: 1700 },
          { id: 'airpods-3', name: 'AirPods (3rd Gen)', basePrice: 1400 },
          { id: 'airpods-2', name: 'AirPods (2nd Gen)', basePrice: 800 },
        ],
      },
      {
        id: 'samsung',
        name: 'Samsung',
        logo: '📱',
        models: [
          { id: 'galaxy-buds-3-pro', name: 'Galaxy Buds 3 Pro', basePrice: 2200 },
          { id: 'galaxy-buds-3', name: 'Galaxy Buds 3', basePrice: 1500 },
          { id: 'galaxy-buds-2-pro', name: 'Galaxy Buds 2 Pro', basePrice: 1700 },
          { id: 'galaxy-buds-2', name: 'Galaxy Buds 2', basePrice: 1000 },
          { id: 'galaxy-buds-fe', name: 'Galaxy Buds FE', basePrice: 800 },
          { id: 'galaxy-buds-live', name: 'Galaxy Buds Live', basePrice: 700 },
        ],
      },
      {
        id: 'sony-audio',
        name: 'Sony',
        logo: '🎵',
        models: [
          { id: 'wh-1000xm6', name: 'WH-1000XM6', basePrice: 5500 },
          { id: 'wh-1000xm5', name: 'WH-1000XM5', basePrice: 4500 },
          { id: 'wh-1000xm4', name: 'WH-1000XM4', basePrice: 3000 },
          { id: 'wh-1000xm3', name: 'WH-1000XM3', basePrice: 1800 },
          { id: 'wf-1000xm5', name: 'WF-1000XM5', basePrice: 3000 },
          { id: 'wf-1000xm4', name: 'WF-1000XM4', basePrice: 2000 },
          { id: 'wh-ch720n', name: 'WH-CH720N', basePrice: 1300 },
          { id: 'linkbuds-s', name: 'LinkBuds S', basePrice: 1500 },
          { id: 'pulse-elite', name: 'PULSE Elite (PS5)', basePrice: 2500 },
        ],
      },
      {
        id: 'bose',
        name: 'Bose',
        logo: '🔊',
        models: [
          { id: 'qc-ultra-headphones-2', name: 'QuietComfort Ultra Headphones (2nd Gen)', basePrice: 5500 },
          { id: 'qc-ultra-headphones', name: 'QuietComfort Ultra Headphones', basePrice: 4500 },
          { id: 'qc-headphones', name: 'QuietComfort Headphones', basePrice: 3500 },
          { id: 'qc-45', name: 'QuietComfort 45', basePrice: 3000 },
          { id: 'qc-ultra-earbuds-2', name: 'QuietComfort Ultra Earbuds (2nd Gen)', basePrice: 3800 },
          { id: 'qc-ultra-earbuds', name: 'QuietComfort Ultra Earbuds', basePrice: 3000 },
          { id: 'qc-earbuds-2', name: 'QuietComfort Earbuds II', basePrice: 2200 },
        ],
      },
      {
        id: 'beats',
        name: 'Beats',
        logo: '🅱️',
        models: [
          { id: 'beats-studio-pro', name: 'Beats Studio Pro', basePrice: 2800 },
          { id: 'beats-solo-4', name: 'Beats Solo 4', basePrice: 1800 },
          { id: 'beats-studio-buds-plus', name: 'Beats Studio Buds +', basePrice: 1500 },
          { id: 'beats-studio-buds', name: 'Beats Studio Buds', basePrice: 1100 },
          { id: 'beats-fit-pro', name: 'Beats Fit Pro', basePrice: 1700 },
          { id: 'powerbeats-pro-2', name: 'Powerbeats Pro 2', basePrice: 2500 },
          { id: 'powerbeats-pro', name: 'Powerbeats Pro', basePrice: 1300 },
        ],
      },
      {
        id: 'jbl',
        name: 'JBL',
        logo: '🔊',
        models: [
          { id: 'tour-one-m2', name: 'Tour One M2', basePrice: 2500 },
          { id: 'tour-pro-2', name: 'Tour Pro 2', basePrice: 2000 },
          { id: 'live-770nc', name: 'Live 770NC', basePrice: 1700 },
          { id: 'live-660nc', name: 'Live 660NC', basePrice: 1300 },
          { id: 'tune-770nc', name: 'Tune 770NC', basePrice: 1100 },
          { id: 'tune-720bt', name: 'Tune 720BT', basePrice: 700 },
        ],
      },
      {
        id: 'sennheiser',
        name: 'Sennheiser',
        logo: '🎧',
        models: [
          { id: 'momentum-4', name: 'Momentum 4 Wireless', basePrice: 3800 },
          { id: 'momentum-3', name: 'Momentum 3 Wireless', basePrice: 2500 },
          { id: 'momentum-tw-4', name: 'Momentum True Wireless 4', basePrice: 3500 },
          { id: 'momentum-tw-3', name: 'Momentum True Wireless 3', basePrice: 2200 },
          { id: 'accentum-plus', name: 'Accentum Plus', basePrice: 2200 },
          { id: 'hd-660s2', name: 'HD 660S2', basePrice: 5500 },
        ],
      },
    ],
  },
  {
    id: 'cameras',
    name: 'Camere',
    icon: camerasImg,
    hasStorage: false,
    brands: [
      {
        id: 'sony-camera',
        name: 'Sony',
        logo: '📸',
        models: [
          { id: 'a1-ii', name: 'Alpha 1 II', basePrice: 95000 },
          { id: 'a1', name: 'Alpha 1', basePrice: 70000 },
          { id: 'a9-iii', name: 'Alpha 9 III', basePrice: 75000 },
          { id: 'a9-ii', name: 'Alpha 9 II', basePrice: 38000 },
          { id: 'a7r-v', name: 'Alpha 7R V', basePrice: 55000 },
          { id: 'a7r-iv', name: 'Alpha 7R IV', basePrice: 38000 },
          { id: 'a7-iv', name: 'Alpha 7 IV', basePrice: 30600 },
          { id: 'a7-iii', name: 'Alpha 7 III', basePrice: 22000 },
          { id: 'a7c-ii', name: 'Alpha 7C II', basePrice: 32000 },
          { id: 'a7c-r', name: 'Alpha 7CR', basePrice: 42000 },
          { id: 'a6700', name: 'Alpha 6700', basePrice: 22000 },
          { id: 'a6400', name: 'Alpha 6400', basePrice: 12000 },
          { id: 'zv-e1', name: 'ZV-E1', basePrice: 32000 },
          { id: 'zv-e10-ii', name: 'ZV-E10 II', basePrice: 14000 },
          { id: 'zv-e10', name: 'ZV-E10', basePrice: 9000 },
          { id: 'zv-1-ii', name: 'ZV-1 II', basePrice: 11000 },
        ],
      },
      {
        id: 'canon',
        name: 'Canon',
        logo: '📷',
        models: [
          { id: 'eos-r1', name: 'EOS R1', basePrice: 110000 },
          { id: 'eos-r5-ii', name: 'EOS R5 Mark II', basePrice: 65000 },
          { id: 'eos-r5', name: 'EOS R5', basePrice: 42000 },
          { id: 'eos-r6-ii', name: 'EOS R6 Mark II', basePrice: 34200 },
          { id: 'eos-r6', name: 'EOS R6', basePrice: 25000 },
          { id: 'eos-r8', name: 'EOS R8', basePrice: 20000 },
          { id: 'eos-r7', name: 'EOS R7', basePrice: 18000 },
          { id: 'eos-r10', name: 'EOS R10', basePrice: 12000 },
          { id: 'eos-r50', name: 'EOS R50', basePrice: 9000 },
          { id: 'eos-rp', name: 'EOS RP', basePrice: 11000 },
          { id: 'powershot-g7-x-iii', name: 'PowerShot G7 X Mark III', basePrice: 11000 },
        ],
      },
      {
        id: 'nikon',
        name: 'Nikon',
        logo: '📷',
        models: [
          { id: 'z9', name: 'Nikon Z9', basePrice: 70000 },
          { id: 'z8', name: 'Nikon Z8', basePrice: 55000 },
          { id: 'z7-ii', name: 'Nikon Z7 II', basePrice: 32000 },
          { id: 'z6-iii', name: 'Nikon Z6 III', basePrice: 36450 },
          { id: 'z6-ii', name: 'Nikon Z6 II', basePrice: 22000 },
          { id: 'z5', name: 'Nikon Z5', basePrice: 14000 },
          { id: 'z50-ii', name: 'Nikon Z50 II', basePrice: 14000 },
          { id: 'z50', name: 'Nikon Z50', basePrice: 9000 },
          { id: 'zf', name: 'Nikon Zf', basePrice: 28000 },
          { id: 'zfc', name: 'Nikon Zfc', basePrice: 11000 },
        ],
      },
      {
        id: 'fujifilm',
        name: 'Fujifilm',
        logo: '🎞️',
        models: [
          { id: 'gfx-100s-ii', name: 'GFX 100S II', basePrice: 80000 },
          { id: 'gfx-100-ii', name: 'GFX 100 II', basePrice: 110000 },
          { id: 'x-h2s', name: 'X-H2S', basePrice: 35000 },
          { id: 'x-h2', name: 'X-H2', basePrice: 32000 },
          { id: 'x-t5', name: 'X-T5', basePrice: 22500 },
          { id: 'x-t4', name: 'X-T4', basePrice: 17000 },
          { id: 'x-s20', name: 'X-S20', basePrice: 18000 },
          { id: 'x-s10', name: 'X-S10', basePrice: 11000 },
          { id: 'x100-vi', name: 'X100VI', basePrice: 32000 },
          { id: 'x100-v', name: 'X100V', basePrice: 22000 },
        ],
      },
      {
        id: 'gopro',
        name: 'GoPro',
        logo: '🏔️',
        models: [
          { id: 'hero-13', name: 'HERO13 Black', basePrice: 6000 },
          { id: 'hero-12', name: 'HERO12 Black', basePrice: 4500 },
          { id: 'hero-11', name: 'HERO11 Black', basePrice: 3500 },
          { id: 'hero-10', name: 'HERO10 Black', basePrice: 2500 },
          { id: 'max-2', name: 'MAX 2 (360°)', basePrice: 6500 },
          { id: 'max', name: 'MAX (360°)', basePrice: 3000 },
        ],
      },
      {
        id: 'dji',
        name: 'DJI',
        logo: '🚁',
        models: [
          { id: 'osmo-pocket-3', name: 'Osmo Pocket 3', basePrice: 7500 },
          { id: 'osmo-pocket-2', name: 'Osmo Pocket 2', basePrice: 3500 },
          { id: 'osmo-action-5-pro', name: 'Osmo Action 5 Pro', basePrice: 5500 },
          { id: 'osmo-action-4', name: 'Osmo Action 4', basePrice: 3500 },
        ],
      },
      {
        id: 'insta360',
        name: 'Insta360',
        logo: '🎥',
        models: [
          { id: 'x4', name: 'Insta360 X4', basePrice: 6500 },
          { id: 'x3', name: 'Insta360 X3', basePrice: 4000 },
          { id: 'ace-pro-2', name: 'Ace Pro 2', basePrice: 6000 },
          { id: 'ace-pro', name: 'Ace Pro', basePrice: 4500 },
        ],
      },
    ],
  },
  {
    id: 'smartwatches',
    name: 'Ceasuri Inteligente',
    icon: smartwatchesImg,
    hasStorage: false,
    brands: [
      {
        id: 'apple-watch',
        name: 'Apple',
        logo: '🍎',
        models: [
          { id: 'watch-ultra-2', name: 'Apple Watch Ultra 2', basePrice: 9500 },
          { id: 'watch-ultra-1', name: 'Apple Watch Ultra (1st Gen)', basePrice: 6500 },
          { id: 'watch-series-10', name: 'Apple Watch Series 10', basePrice: 6000 },
          { id: 'watch-series-9', name: 'Apple Watch Series 9', basePrice: 4500 },
          { id: 'watch-series-8', name: 'Apple Watch Series 8', basePrice: 3500 },
          { id: 'watch-series-7', name: 'Apple Watch Series 7', basePrice: 2500 },
          { id: 'watch-series-6', name: 'Apple Watch Series 6', basePrice: 1800 },
          { id: 'watch-se-2', name: 'Apple Watch SE (2nd Gen)', basePrice: 2500 },
          { id: 'watch-se-1', name: 'Apple Watch SE (1st Gen)', basePrice: 1500 },
        ],
      },
      {
        id: 'samsung-watch',
        name: 'Samsung',
        logo: '⌚',
        models: [
          { id: 'galaxy-watch-ultra', name: 'Galaxy Watch Ultra', basePrice: 6500 },
          { id: 'galaxy-watch-7', name: 'Galaxy Watch 7', basePrice: 3500 },
          { id: 'galaxy-watch-6-classic', name: 'Galaxy Watch 6 Classic', basePrice: 3500 },
          { id: 'galaxy-watch-6', name: 'Galaxy Watch 6', basePrice: 2500 },
          { id: 'galaxy-watch-5-pro', name: 'Galaxy Watch 5 Pro', basePrice: 2800 },
          { id: 'galaxy-watch-5', name: 'Galaxy Watch 5', basePrice: 1800 },
          { id: 'galaxy-watch-4-classic', name: 'Galaxy Watch 4 Classic', basePrice: 1500 },
          { id: 'galaxy-watch-4', name: 'Galaxy Watch 4', basePrice: 1100 },
        ],
      },
      {
        id: 'garmin',
        name: 'Garmin',
        logo: '🏃',
        models: [
          { id: 'fenix-8-solar', name: 'Fenix 8 Solar', basePrice: 14000 },
          { id: 'fenix-8', name: 'Fenix 8', basePrice: 11500 },
          { id: 'fenix-7-pro', name: 'Fenix 7 Pro', basePrice: 8500 },
          { id: 'fenix-7', name: 'Fenix 7', basePrice: 6500 },
          { id: 'epix-pro-gen-2', name: 'Epix Pro (Gen 2)', basePrice: 9500 },
          { id: 'forerunner-965', name: 'Forerunner 965', basePrice: 6500 },
          { id: 'forerunner-955', name: 'Forerunner 955', basePrice: 4500 },
          { id: 'forerunner-265', name: 'Forerunner 265', basePrice: 4000 },
          { id: 'forerunner-255', name: 'Forerunner 255', basePrice: 2800 },
          { id: 'venu-3', name: 'Venu 3', basePrice: 3500 },
          { id: 'venu-2-plus', name: 'Venu 2 Plus', basePrice: 2500 },
          { id: 'instinct-2x-solar', name: 'Instinct 2X Solar', basePrice: 4500 },
        ],
      },
      {
        id: 'google',
        name: 'Google',
        logo: '🔵',
        models: [
          { id: 'pixel-watch-3-xl', name: 'Pixel Watch 3 (45mm)', basePrice: 4000 },
          { id: 'pixel-watch-3', name: 'Pixel Watch 3 (41mm)', basePrice: 3500 },
          { id: 'pixel-watch-2', name: 'Pixel Watch 2', basePrice: 2500 },
          { id: 'pixel-watch-1', name: 'Pixel Watch (1st Gen)', basePrice: 1700 },
        ],
      },
      {
        id: 'huawei',
        name: 'Huawei',
        logo: '🔶',
        models: [
          { id: 'watch-gt-5-pro', name: 'Watch GT 5 Pro', basePrice: 4500 },
          { id: 'watch-gt-5', name: 'Watch GT 5', basePrice: 3000 },
          { id: 'watch-gt-4', name: 'Watch GT 4', basePrice: 2200 },
          { id: 'watch-ultimate', name: 'Watch Ultimate', basePrice: 8500 },
          { id: 'watch-fit-3', name: 'Watch Fit 3', basePrice: 1500 },
        ],
      },
      {
        id: 'xiaomi',
        name: 'Xiaomi',
        logo: '🟠',
        models: [
          { id: 'watch-s4', name: 'Watch S4', basePrice: 2200 },
          { id: 'watch-s3', name: 'Watch S3', basePrice: 1700 },
          { id: 'watch-2-pro', name: 'Watch 2 Pro', basePrice: 2500 },
          { id: 'smart-band-9-pro', name: 'Smart Band 9 Pro', basePrice: 1100 },
          { id: 'smart-band-9', name: 'Smart Band 9', basePrice: 600 },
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
  conditionModifier: number,
  minStorageModifier: number = 1
): number {
  // basePrice corresponds to the model's MINIMUM available storage. Scale up
  // proportionally when the user picks a larger memory option.
  const safeMin = minStorageModifier > 0 ? minStorageModifier : 1;
  const ratio = storageModifier / safeMin;
  return Math.round(basePrice * ratio * conditionModifier);
}

/**
 * Helper to check if a model is supported for selling
 */
export function isModelSupported(model: DeviceModel): boolean {
  return model.supported !== false;
}
