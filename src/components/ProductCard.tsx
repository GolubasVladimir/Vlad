import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Package, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import type { Product } from '@/hooks/useProducts';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/currency';

interface ProductCardProps {
  product: Product;
  index?: number;
}

import { getConditionInfo } from '@/data/conditionInfo';

const conditionColors: Record<string, string> = {
  new: 'bg-primary/10 text-primary',
  'like-new': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  excellent: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  good: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  used: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const { addToCart, items } = useCart();
  const isInCart = items.some((item) => item.product.id === product.id);
  
  // Combine image_url with images array
  const allImages = [
    ...(product.image_url ? [product.image_url] : []),
    ...(product.images || []),
  ].filter((img, idx, arr) => arr.indexOf(img) === idx);
  
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    toast.success(`${product.name} adăugat în coș!`);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden hover:shadow-lg transition-all duration-300"
    >
      <Link to={`/products/${product.id}`}>
        {/* Image Section */}
        <div className="relative aspect-square bg-muted/30 flex items-center justify-center p-8">
          {allImages.length > 0 ? (
            <img
              src={allImages[activeImageIndex]}
              alt={product.name}
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <Package className="w-20 h-20 text-muted-foreground/50" />
          )}

          {/* Image Navigation */}
          {allImages.length > 1 && (
            <>
              <button
                onClick={handlePrevImage}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNextImage}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Dots Indicator */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
                {allImages.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setActiveImageIndex(idx);
                    }}
                    className={cn(
                      "w-1.5 h-1.5 rounded-full transition-all",
                      idx === activeImageIndex
                        ? "bg-primary w-3"
                        : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                    )}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-2 mb-2">
            <Badge variant="secondary" className="text-xs">
              {product.brand}
            </Badge>
            <Badge
              className={`text-xs ${conditionColors[product.condition] || 'bg-secondary text-secondary-foreground'}`}
              title={getConditionInfo(product.condition).description}
            >
              {getConditionInfo(product.condition).label}
            </Badge>
          </div>

          <h3 className="font-semibold text-foreground mb-1 line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          {/* Condition description — gives buyers context at a glance */}
          {getConditionInfo(product.condition).description && (
            <p className="text-xs text-muted-foreground/90 italic mb-2 line-clamp-2">
              {getConditionInfo(product.condition).description}
            </p>
          )}

          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {product.description}
          </p>

          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            {product.storage && <span>{product.storage}</span>}
            {product.storage && product.color && <span>•</span>}
            {product.color && <span>{product.color}</span>}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-foreground">
              {formatPrice(product.price)}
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
