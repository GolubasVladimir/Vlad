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

export const deviceCategories = [
  { id: 'smartphones', name: 'Smartphones', icon: '📱' },
  { id: 'tablets', name: 'Tablets', icon: '📲' },
  { id: 'laptops', name: 'Laptops', icon: '💻' },
  { id: 'smartwatches', name: 'Smartwatches', icon: '⌚' },
];

export const brands: DeviceBrand[] = [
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
      { id: 'iphone-13-pro', name: 'iPhone 13 Pro', basePrice: 350 },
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
      { id: 'galaxy-s23-plus', name: 'Galaxy S23+', basePrice: 380 },
      { id: 'galaxy-s23', name: 'Galaxy S23', basePrice: 320 },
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
      { id: 'pixel-7a', name: 'Pixel 7a', basePrice: 200 },
    ],
  },
  {
    id: 'oneplus',
    name: 'OnePlus',
    logo: '🔴',
    models: [
      { id: 'oneplus-12', name: 'OnePlus 12', basePrice: 380 },
      { id: 'oneplus-11', name: 'OnePlus 11', basePrice: 300 },
      { id: 'oneplus-open', name: 'OnePlus Open', basePrice: 650 },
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
