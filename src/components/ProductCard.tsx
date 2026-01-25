import { motion } from 'framer-motion';
import { ShoppingCart, Package, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import type { Product } from '@/hooks/useProducts';

interface ProductCardProps {
  product: Product;
  index?: number;
}

const conditionColors: Record<string, string> = {
  new: 'bg-primary/10 text-primary',
  'like-new': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  used: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const { addToCart, items } = useCart();
  const isInCart = items.some((item) => item.product.id === product.id);

  const handleAddToCart = () => {
    addToCart(product);
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group bg-card rounded-2xl border border-border/50 shadow-card overflow-hidden hover:shadow-lg transition-all duration-300"
    >
      <div className="aspect-square bg-muted/30 flex items-center justify-center p-8">
        {product.image_url ? (
          <img
            src={product.image_url}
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
          <Badge className={`text-xs ${conditionColors[product.condition] || 'bg-secondary text-secondary-foreground'}`}>
            {product.condition}
          </Badge>
        </div>

        <h3 className="font-semibold text-foreground mb-1 line-clamp-1 group-hover:text-primary transition-colors">
          {product.name}
        </h3>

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
            ${product.price.toFixed(2)}
          </span>
          <Button 
            size="sm" 
            variant={isInCart ? "secondary" : "hero"}
            onClick={handleAddToCart}
          >
            {isInCart ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                In Cart
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4 mr-2" />
                Add to Cart
              </>
            )}
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
