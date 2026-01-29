import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingCart, Check, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ImageGallery from '@/components/ImageGallery';
import { useProduct } from '@/hooks/useProduct';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { formatPrice } from '@/lib/currency';

const conditionColors: Record<string, string> = {
  new: 'bg-primary/10 text-primary',
  'like-new': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  used: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

const conditionLabels: Record<string, string> = {
  new: 'Nou',
  'like-new': 'Ca Nou',
  used: 'Folosit - Stare Bună',
};

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: product, isLoading, error } = useProduct(id);
  const { addToCart, items } = useCart();
  
  const isInCart = product ? items.some((item) => item.product.id === product.id) : false;

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product);
    toast.success(`${product.name} adăugat în coș!`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4 text-center">
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Produs Negăsit</h1>
            <p className="text-muted-foreground mb-6">Produsul pe care îl cauți nu există sau a fost eliminat.</p>
            <Button variant="hero" onClick={() => navigate('/products')}>
              Răsfoiește Produsele
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Înapoi
          </Button>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Image Gallery */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <ImageGallery
                images={product.images || []}
                mainImage={product.image_url}
                productName={product.name}
              />
            </motion.div>

            {/* Product Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              {/* Category & Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{product.category}</Badge>
                <Badge variant="secondary">{product.brand}</Badge>
                <Badge className={conditionColors[product.condition] || 'bg-secondary text-secondary-foreground'}>
                  {conditionLabels[product.condition] || product.condition}
                </Badge>
              </div>

              {/* Title */}
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground">
                {product.name}
              </h1>

              {/* Price */}
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-primary">
                  {formatPrice(product.price)}
                </span>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-2 gap-4 py-4 border-y border-border">
                <div>
                  <p className="text-sm text-muted-foreground">Marcă</p>
                  <p className="font-medium text-foreground">{product.brand}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Stare</p>
                  <p className="font-medium text-foreground">{conditionLabels[product.condition] || product.condition}</p>
                </div>
                {product.storage && (
                  <div>
                    <p className="text-sm text-muted-foreground">Stocare</p>
                    <p className="font-medium text-foreground">{product.storage}</p>
                  </div>
                )}
                {product.color && (
                  <div>
                    <p className="text-sm text-muted-foreground">Culoare</p>
                    <p className="font-medium text-foreground">{product.color}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground">Categorie</p>
                  <p className="font-medium text-foreground">{product.category}</p>
                </div>
              </div>

              {/* Description */}
              {product.description && (
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Descriere</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Add to Cart */}
              <Button
                size="lg"
                variant={isInCart ? "secondary" : "hero"}
                className="w-full"
                onClick={handleAddToCart}
              >
                {isInCart ? (
                  <>
                    <Check className="w-5 h-5 mr-2" />
                    În Coș
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    Adaugă în Coș
                  </>
                )}
              </Button>
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;
