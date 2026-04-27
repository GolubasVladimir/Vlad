import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Product } from './useProducts';
import type { ProductVariant } from './useProductVariants';

export interface ProductCardItem {
  product: Product;
  variant?: ProductVariant;
  // Display fields (resolved from variant when present, else from product)
  displayPrice: number;
  displayCondition: string;
  displayStorage: string | null;
  displayColor: string | null;
  cardKey: string;
}

/**
 * Fetches active products and "explodes" each into one card per available
 * condition. If a product has variants, we group its active variants by
 * `condition` and emit one card per condition (using the cheapest variant
 * for that condition as the representative). Products without variants
 * fall back to a single card based on the product row itself.
 */
export const useProductsWithVariants = (category?: string) => {
  return useQuery({
    queryKey: ['products-with-variants', category],
    queryFn: async (): Promise<ProductCardItem[]> => {
      let productsQuery = supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (category) {
        productsQuery = productsQuery.eq('category', category);
      }

      const { data: products, error: prodErr } = await productsQuery;
      if (prodErr) throw prodErr;
      if (!products || products.length === 0) return [];

      const productIds = products.map((p) => p.id);
      const { data: variants, error: varErr } = await supabase
        .from('product_variants')
        .select('*')
        .in('product_id', productIds)
        .eq('is_active', true)
        .order('price', { ascending: true });

      if (varErr) throw varErr;

      const variantsByProduct = new Map<string, ProductVariant[]>();
      (variants ?? []).forEach((v) => {
        const list = variantsByProduct.get(v.product_id) ?? [];
        list.push(v as ProductVariant);
        variantsByProduct.set(v.product_id, list);
      });

      const cards: ProductCardItem[] = [];

      for (const product of products as Product[]) {
        const productVariants = variantsByProduct.get(product.id) ?? [];

        if (productVariants.length === 0) {
          // No variants — show the base product as one card
          cards.push({
            product,
            displayPrice: Number(product.price),
            displayCondition: product.condition,
            displayStorage: product.storage,
            displayColor: product.color,
            cardKey: product.id,
          });
          continue;
        }

        // Group by condition; pick cheapest variant per condition as representative
        const byCondition = new Map<string, ProductVariant>();
        for (const v of productVariants) {
          const existing = byCondition.get(v.condition);
          if (!existing || Number(v.price) < Number(existing.price)) {
            byCondition.set(v.condition, v);
          }
        }

        for (const [condition, variant] of byCondition) {
          cards.push({
            product,
            variant,
            displayPrice: Number(variant.price),
            displayCondition: condition,
            displayStorage: variant.storage ?? product.storage,
            displayColor: variant.color ?? product.color,
            cardKey: `${product.id}::${condition}`,
          });
        }
      }

      return cards;
    },
  });
};
