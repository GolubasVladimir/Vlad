/**
 * Centralized labels and short descriptions for product conditions.
 * Used in catalog pages (ProductCard, ProductDetail) so the buyer
 * understands what each grade actually means.
 */
export interface ConditionInfo {
  label: string;
  description: string;
}

export const CONDITION_INFO: Record<string, ConditionInfo> = {
  'like-new': {
    label: 'Ca nou',
    description: 'Produsul este în stare nouă sau aproape perfectă',
  },
  excellent: {
    label: 'Excelent',
    description: 'Carcasa sau ecranul pot prezenta câteva zgârieturi foarte fine',
  },
  good: {
    label: 'Bun',
    description: 'Ecranul poate prezenta zgârieturi superficiale iar carcasa poate prezenta zgârieturi puțin vizibile, puncte sau decolorări',
  },
  // Legacy fallbacks (nu ar trebui sa mai apara in date)
  new: {
    label: 'Ca nou',
    description: 'Produsul este în stare nouă sau aproape perfectă',
  },
  used: {
    label: 'Bun',
    description: 'Ecranul poate prezenta zgârieturi superficiale iar carcasa poate prezenta zgârieturi puțin vizibile, puncte sau decolorări',
  },
};

// Ordinea fixa de afisare in catalog: Ca nou -> Excelent -> Bun
export const CONDITION_ORDER: string[] = ['like-new', 'excellent', 'good'];

export const sortConditions = (conds: string[]): string[] => {
  const rank = (c: string) => {
    const i = CONDITION_ORDER.indexOf(c);
    return i === -1 ? 999 : i;
  };
  return [...conds].sort((a, b) => rank(a) - rank(b));
};

export const getConditionInfo = (condition: string): ConditionInfo =>
  CONDITION_INFO[condition] ?? { label: condition, description: '' };
