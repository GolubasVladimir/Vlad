// Battery upgrade options for smartphones
// Pricing tiers based on the selected variant price (in MDL):
//   < 7000        => +500 MDL
//   7000 - 13000  => +800 MDL
//   > 13000       => +1500 MDL

export type BatteryOption = 'standard' | 'new';

export interface BatteryOptionInfo {
  key: BatteryOption;
  label: string;
  description: string;
}

export const BATTERY_OPTIONS: BatteryOptionInfo[] = [
  {
    key: 'standard',
    label: 'Standard',
    description: 'Toate bateriile au minimum 85% sănătate',
  },
  {
    key: 'new',
    label: 'Baterie nouă',
    description: 'Capacitatea bateriei va fi de 100%, la fel ca în cazul unui dispozitiv nou.',
  },
];

export const getBatteryInfo = (key: BatteryOption | string | null | undefined): BatteryOptionInfo => {
  return BATTERY_OPTIONS.find((b) => b.key === key) || BATTERY_OPTIONS[0];
};

/**
 * Returns the additional MDL fee for the "Baterie nouă" option,
 * computed from the base device price.
 */
export const getNewBatteryFee = (basePrice: number): number => {
  if (basePrice < 7000) return 500;
  if (basePrice <= 13000) return 800;
  return 1500;
};

/**
 * Whether the battery option should be offered for a given product category.
 * Only smartphones support this upgrade.
 */
export const supportsBatteryOption = (category: string | null | undefined): boolean => {
  if (!category) return false;
  const c = category.toLowerCase();
  return c.includes('smartphone') || c.includes('telefon');
};
