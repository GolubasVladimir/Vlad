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
  new: {
    label: 'Nou',
    description: 'Produs verificat, adus la viață și gata de performanță',
  },
  'like-new': {
    label: 'Ca Nou',
    description: 'Stare perfectă, fără zgârieturi sau semne de utilizare',
  },
  excellent: {
    label: 'Excelent',
    description: 'Semne minore de utilizare, fără zgârieturi vizibile',
  },
  good: {
    label: 'Bun',
    description: 'Zgârieturi ușoare, complet funcțional',
  },
  used: {
    label: 'Folosit',
    description: 'Semne vizibile de utilizare, complet funcțional',
  },
};

export const getConditionInfo = (condition: string): ConditionInfo =>
  CONDITION_INFO[condition] ?? { label: condition, description: '' };
