/**
 * Format a price in MDL (Moldovan Leu)
 * @param amount - The numeric amount to format
 * @returns Formatted string like "1,234 MDL"
 */
export const formatPrice = (amount: number): string => {
  return `${amount.toLocaleString('ro-MD', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} MDL`;
};

/**
 * Format a price with decimals in MDL (Moldovan Leu)
 * @param amount - The numeric amount to format
 * @returns Formatted string like "1,234.50 MDL"
 */
export const formatPriceWithDecimals = (amount: number): string => {
  return `${amount.toLocaleString('ro-MD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MDL`;
};
