import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Package, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart, cartLineKey } from '@/contexts/CartContext';
import { toast } from 'sonner';
import type { Product } from '@/hooks/useProducts';
import type { ProductVariant } from '@/hooks/useProductVariants';
import { formatPrice } from '@/lib/currency';

interface ProductCardProps {
  product: Product;
  index?: number;
  variant?: ProductVariant;
  displayPrice?: number;
  displayCondition?: string;
  displayStorage?: string | null;
  displayColor?: string | null;
}

import { getConditionInfo } from '@/data/conditionInfo';

const conditionColors: Record<string, string> = {
  new: 'bg-primary/10 text-primary',
  'like-new': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  excellent: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  good: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  used: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

const ProductCard = ({
  product,
  index = 0,
  variant,
  displayPrice,
  displayCondition,
  displayStorage,
  displayColor,
}: ProductCardProps) => {
  const { addToCart, items } = useCart();

  const condition = displayCondition ?? product.condition;
  const price = displayPrice ?? Number(product.price);
  const storage = displayStorage ?? product.storage;
  const color = displayColor ?? product.color;

  // Cart key matching CartContext.cartLineKey logic
  const lineKey = variant ? `${product.id}::${variant.id}` : product.id;
  const isInCart = items.some((item) => cartLineKey(item) === lineKey);

  const thumbnail = product.image_url || product.images?.[0] || null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, variant);
    toast.success(`${product.name} (${getConditionInfo(condition).label}) adăugat în coș!`);
  };

  // Link to product detail; preselect this condition if we have a variant
  const detailHref = variant
    ? `/products/${product.id}?condition=${encodeURIComponent(condition)}&variant=${variant.id}`
    : `/products/${product.id}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden hover:shadow-lg transition-all duration-300"
    >
      <Link to={detailHref}>
        {/* Image Section — single thumbnail only */}
        <div className="relative aspect-square bg-muted/30 flex items-center justify-center p-8">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={product.name}
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <Package className="w-20 h-20 text-muted-foreground/50" />
          )}
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-2 mb-2">
            <Badge variant="secondary" className="text-xs">
              {product.brand}
            </Badge>
            <Badge
              className={`text-xs ${conditionColors[condition] || 'bg-secondary text-secondary-foreground'}`}
              title={getConditionInfo(condition).description}
            >
              {getConditionInfo(condition).label}
            </Badge>
          </div>

          <h3 className="font-semibold text-foreground mb-1 line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          {/* Condition description — gives buyers context at a glance */}
          {getConditionInfo(condition).description && (
            <p className="text-xs text-muted-foreground/90 italic mb-2 line-clamp-2">
              {getConditionInfo(condition).description}
            </p>
          )}

          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {product.description}
          </p>

          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            {storage && <span>{storage}</span>}
            {storage && color && <span>•</span>}
            {color && <span>{color}</span>}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-foreground">
              {formatPrice(price)}
            </span>
            <Button
              size="sm"
              variant={isInCart ? "secondary" : "hero"}
              onClick={handleAddToCart}
            >
              {isInCart ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  În Coș
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Adaugă
                </>
              )}
            </Button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
