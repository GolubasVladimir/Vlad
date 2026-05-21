import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingCart, Check, Package, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ImageGallery from '@/components/ImageGallery';
import AuthModal from '@/components/AuthModal';
import { useProduct } from '@/hooks/useProduct';
import { useProductVariants, type ProductVariant } from '@/hooks/useProductVariants';
import { useProductColorImages } from '@/hooks/useProductColorImages';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { formatPrice } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { CONDITION_INFO, getConditionInfo, sortConditions } from '@/data/conditionInfo';
import { getModelDescription } from '@/data/modelDescriptions';
import {
  BATTERY_OPTIONS,
  getNewBatteryFee,
  supportsBatteryOption,
  type BatteryOption,
} from '@/data/batteryOptions';
import { storageOptions } from '@/data/devices';

// Map a storage label like "256 GB" or "256GB" / "1TB" to its priceModifier.
function getStorageModifier(label: string | null | undefined): number {
  if (!label) return 1;
  const normalized = label.toLowerCase().replace(/\s+/g, '');
  const match = storageOptions.find(
    (s) => s.size.toLowerCase().replace(/\s+/g, '') === normalized
  );
  return match?.priceModifier ?? 1;
}

const conditionColors: Record<string, string> = {
  new: 'bg-primary/10 text-primary',
  'like-new': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  excellent: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  good: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  used: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: product, isLoading, error } = useProduct(id);
  const { data: variants = [] } = useProductVariants(id);
  const { data: colorImageGroups = [] } = useProductColorImages(id);
  const { addToCart, items } = useCart();

  const [selectedCondition, setSelectedCondition] = useState<string | null>(null);
  const [selectedStorage, setSelectedStorage] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedBattery, setSelectedBattery] = useState<BatteryOption>('standard');
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Scroll to top when opening a product page
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [id]);

  const hasVariants = variants.length > 0;

  const conditions = useMemo(
    () => sortConditions(Array.from(new Set(variants.map((v) => v.condition)))),
    [variants]
  );
  // Show all storages and colors that exist on the product, regardless of the
  // current condition/storage selection. This way the buyer always sees every
  // option (e.g. both colours of Galaxy S21+) even when the variants are split
  // across different conditions or memory tiers.
  const storages = useMemo(
    () =>
      Array.from(
        new Set(
          variants
            .map((v) => v.storage)
            .filter((s): s is string => !!s)
        )
      ).sort((a, b) => getStorageModifier(a) - getStorageModifier(b)),
    [variants]
  );
  const colors = useMemo(
    () =>
      Array.from(
        new Set(
          variants
            .map((v) => v.color)
            .filter((c): c is string => !!c)
        )
      ),
    [variants]
  );

  // Default selections — prefer the product's own condition/storage
  // (the one shown on the catalog card) so the buyer doesn't see a
  // mismatch between the badge and the preselected variant.
  useEffect(() => {
    if (variants.length === 0 || selectedCondition) return;
    if (product?.condition && conditions.includes(product.condition)) {
      setSelectedCondition(product.condition);
    } else {
      setSelectedCondition(conditions[0] ?? variants[0].condition);
    }
  }, [variants, selectedCondition, product?.condition, conditions]);

  useEffect(() => {
    if (storages.length === 0) return;
    if (storages.includes(selectedStorage || '')) return;
    // Prefer the product's own storage, otherwise pick the smallest one
    // (so the price shown matches the base price on the catalog).
    if (product?.storage && storages.includes(product.storage)) {
      setSelectedStorage(product.storage);
      return;
    }
    const smallest = [...storages].sort(
      (a, b) => getStorageModifier(a) - getStorageModifier(b)
    )[0];
    setSelectedStorage(smallest ?? storages[0]);
  }, [storages, selectedStorage, product?.storage]);

  useEffect(() => {
    if (colors.length === 0) return;
    if (colors.includes(selectedColor || '')) return;
    // Prefer the color whose gallery matches the thumbnail shown on the catalog card,
    // so the preselected color reflects the image the buyer just clicked on.
    const matchingByImage = product?.image_url
      ? (colorImageGroups.find((g) => g.images?.[0] === product.image_url)?.color
          ?? colorImageGroups.find((g) => g.images?.includes(product.image_url!))?.color)
      : undefined;
    if (matchingByImage && colors.includes(matchingByImage)) {
      setSelectedColor(matchingByImage);
      return;
    }
    if (product?.color && colors.includes(product.color)) {
      setSelectedColor(product.color);
      return;
    }
    setSelectedColor(colors[0]);
  }, [colors, selectedColor, colorImageGroups, product?.image_url, product?.color]);

  const selectedVariant: ProductVariant | undefined = useMemo(() => {
    if (!hasVariants) return undefined;
    // Try exact match first
    const exact = variants.find(
      (v) =>
        v.condition === selectedCondition &&
        (storages.length === 0 || v.storage === selectedStorage) &&
        (colors.length === 0 || v.color === selectedColor)
    );
    if (exact) return exact;
    // Fallback: same color+storage, any condition (so buyer still sees a price/photo)
    return variants.find(
      (v) =>
        (storages.length === 0 || v.storage === selectedStorage) &&
        (colors.length === 0 || v.color === selectedColor)
    );
  }, [variants, hasVariants, selectedCondition, selectedStorage, selectedColor, storages.length, colors.length]);

  const rawVariantPrice = selectedVariant ? Number(selectedVariant.price) : product?.price ?? 0;
  // Variant prices in DB are stored for the product's MINIMUM available storage.
  // Scale up proportionally when the buyer picks a larger memory option.
  const minStorageModifier = storages.length > 0
    ? Math.min(...storages.map((s) => getStorageModifier(s)))
    : 1;
  const selectedStorageModifier = getStorageModifier(selectedStorage);
  const storageScale = minStorageModifier > 0 ? selectedStorageModifier / minStorageModifier : 1;
  const basePrice = Math.round(rawVariantPrice * storageScale);
  const showBatteryOption = supportsBatteryOption(product?.category);
  const batteryFee =
    showBatteryOption && selectedBattery === 'new' ? getNewBatteryFee(basePrice) : 0;
  const displayPrice = basePrice + batteryFee;
  const displayCondition = selectedVariant?.condition || product?.condition || 'new';
  const displayStorage = selectedVariant?.storage || product?.storage;
  const displayColor = selectedVariant?.color || product?.color;

  const isInCart = product ? items.some((item) => {
    const sameBattery = (item.batteryOption ?? 'standard') === (showBatteryOption ? selectedBattery : 'standard');
    if (selectedVariant) return item.variant?.id === selectedVariant.id && sameBattery;
    return item.product.id === product.id && !item.variant && sameBattery;
  }) : false;

  const isOutOfStock =
    hasVariants && !!selectedVariant && selectedVariant.stock_quantity <= 0;
  const noMatchingVariant = hasVariants && !selectedVariant;

  const handleAddToCart = () => {
    if (!product) return;
    if (noMatchingVariant) {
      toast.error('Această configurație nu este disponibilă');
      return;
    }
    if (isOutOfStock) {
      toast.error('Momentan nu mai este pe stoc. Alege alte specificații sau alt model.');
      return;
    }
    // Resolve the image that matches the selected color so the cart
    // shows the right photo (Green vs Black, etc.).
    const colorGroup = displayColor
      ? colorImageGroups.find((g) => g.color === displayColor)
      : undefined;
    const colorImage = colorGroup?.images?.[0] ?? product.image_url;
    addToCart(
      product,
      selectedVariant,
      showBatteryOption ? selectedBattery : 'standard',
      basePrice,
      colorImage,
    );
    toast.success(`${product.name} adăugat în coș!`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onAuthClick={() => setShowAuthModal(true)} />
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
        <Header onAuthClick={() => setShowAuthModal(true)} />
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
      <Header onAuthClick={() => setShowAuthModal(true)} />
      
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
            {/* Image Gallery — switches to color-specific gallery when one is configured */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {(() => {
                const colorGroup = displayColor
                  ? colorImageGroups.find((g) => g.color === displayColor)
                  : undefined;
                const useColorGallery = !!colorGroup && colorGroup.images.length > 0;
                return (
                  <ImageGallery
                    images={useColorGallery ? colorGroup!.images.slice(1) : product.images || []}
                    mainImage={useColorGallery ? colorGroup!.images[0] : product.image_url}
                    productName={product.name}
                  />
                );
              })()}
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
                <Badge className={conditionColors[displayCondition] || 'bg-secondary text-secondary-foreground'}>
                  {getConditionInfo(displayCondition).label}
                </Badge>
              </div>

              {/* Title */}
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground">
                {product.name}
              </h1>

              {/* Price & Add to Cart sticky on mobile */}
              <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border p-4 shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.1)]">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">Preț total</span>
                    <span className="text-2xl font-bold text-primary">
                      {formatPrice(displayPrice)}
                    </span>
                  </div>
                  <Button
                    size="lg"
                    variant={isInCart ? "secondary" : "hero"}
                    className="flex-1 max-w-[200px]"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || noMatchingVariant}
                  >
                    {isOutOfStock || noMatchingVariant ? (
                      <>
                        <Package className="w-5 h-5 mr-2" />
                        Stoc epuizat
                      </>
                    ) : isInCart ? (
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
                </div>
              </div>

              {/* Price - desktop only */}
              <div className="hidden lg:flex items-baseline gap-2">
                <span className="text-4xl font-bold text-primary">
                  {formatPrice(displayPrice)}
                </span>
              </div>

              {/* Variant selectors */}
              {hasVariants && (
                <div className="space-y-4">
                  {conditions.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Stare</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {conditions.map((c) => {
                          const info = getConditionInfo(c);
                          const isSelected = selectedCondition === c;
                          return (
                            <button
                              key={c}
                              onClick={() => setSelectedCondition(c)}
                              className={cn(
                                'text-left px-4 py-3 rounded-lg border transition-all',
                                isSelected
                                  ? 'border-primary bg-primary/10'
                                  : 'border-border hover:border-primary/50'
                              )}
                            >
                              <div className={cn('font-medium text-sm', isSelected ? 'text-primary' : 'text-foreground')}>
                                {info.label}
                              </div>
                              {info.description && (
                                <div className="text-xs text-muted-foreground mt-0.5 leading-snug">
                                  {info.description}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {showBatteryOption && (
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Baterie</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {BATTERY_OPTIONS.map((opt) => {
                          const isSelected = selectedBattery === opt.key;
                          const fee = opt.key === 'new' ? getNewBatteryFee(basePrice) : 0;
                          return (
                            <button
                              key={opt.key}
                              onClick={() => setSelectedBattery(opt.key)}
                              className={cn(
                                'text-left px-4 py-3 rounded-lg border transition-all',
                                isSelected
                                  ? 'border-primary bg-primary/10'
                                  : 'border-border hover:border-primary/50'
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className={cn('font-medium text-sm', isSelected ? 'text-primary' : 'text-foreground')}>
                                  {opt.label}
                                </div>
                                {fee > 0 && (
                                  <div className={cn('text-xs font-semibold', isSelected ? 'text-primary' : 'text-muted-foreground')}>
                                    +{formatPrice(fee)}
                                  </div>
                                )}
                              </div>
                              <div className="text-xs text-muted-foreground mt-0.5 leading-snug">
                                {opt.description}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {storages.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Memorie</p>
                      <div className="flex flex-wrap gap-2">
                        {storages.map((s) => (
                          <button
                            key={s}
                            onClick={() => setSelectedStorage(s)}
                            className={cn(
                              'px-4 py-2 rounded-lg border text-sm font-medium transition-all',
                              selectedStorage === s
                                ? 'border-primary bg-primary/10 text-primary'
                                : 'border-border hover:border-primary/50'
                            )}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {colors.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Culoare</p>
                      <div className="flex flex-wrap gap-2">
                        {colors.map((c) => (
                          <button
                            key={c}
                            onClick={() => setSelectedColor(c)}
                            className={cn(
                              'px-4 py-2 rounded-lg border text-sm font-medium transition-all',
                              selectedColor === c
                                ? 'border-primary bg-primary/10 text-primary'
                                : 'border-border hover:border-primary/50'
                            )}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {(isOutOfStock || noMatchingVariant) && (
                    <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                      ⚠ Momentan nu mai este pe stoc pentru această configurație.
                      <br />
                      <span className="text-foreground/80">
                        Poți alege alte specificații (memorie, culoare, stare) sau alt model.
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Add to Cart — desktop, sticky after selectors */}
              <div className="hidden lg:block sticky top-[calc(4rem+1.5rem)] z-10 rounded-xl border border-border/60 bg-background/95 backdrop-blur-sm p-4 shadow-sm">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <span className="text-sm text-muted-foreground">Preț total</span>
                  <span className="text-2xl font-bold text-primary">{formatPrice(displayPrice)}</span>
                </div>
                <Button
                  size="lg"
                  variant={isInCart ? "secondary" : "hero"}
                  className="w-full"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock || noMatchingVariant}
                >
                  {isOutOfStock || noMatchingVariant ? (
                    <>
                      <Package className="w-5 h-5 mr-2" />
                      Stoc epuizat
                    </>
                  ) : isInCart ? (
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
              </div>

              {/* Specs */}
              <div className="grid grid-cols-2 gap-4 py-4 border-y border-border">
                <div>
                  <p className="text-sm text-muted-foreground">Marcă</p>
                  <p className="font-medium text-foreground">{product.brand}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Stare</p>
                  <p className="font-medium text-foreground">{getConditionInfo(displayCondition).label}</p>
                </div>
                {displayStorage && (
                  <div>
                    <p className="text-sm text-muted-foreground">Stocare</p>
                    <p className="font-medium text-foreground">{displayStorage}</p>
                  </div>
                )}
                {displayColor && (
                  <div>
                    <p className="text-sm text-muted-foreground">Culoare</p>
                    <p className="font-medium text-foreground">{displayColor}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground">Categorie</p>
                  <p className="font-medium text-foreground">{product.category}</p>
                </div>
              </div>

              {/* Technical specifications from model database */}
              {(() => {
                const modelDesc = getModelDescription(product.name, product.brand, product.category);
                if (!modelDesc) return null;
                return (
                  <div className="space-y-3 rounded-xl border border-border/60 bg-muted/20 p-4">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <Info className="w-4 h-4 text-primary" />
                      Specificații tehnice
                    </h3>
                    {modelDesc.summary && (
                      <p className="text-sm text-muted-foreground leading-relaxed">{modelDesc.summary}</p>
                    )}
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                      {modelDesc.specs.map((s) => (
                        <div key={s.label} className="flex flex-col">
                          <dt className="text-xs text-muted-foreground">{s.label}</dt>
                          <dd className="font-medium text-foreground">{s.value}</dd>
                        </div>
                      ))}
                    </dl>
                    {modelDesc.notes?.map((note, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300 leading-relaxed"
                      >
                        <strong>Notă:</strong> {note}
                      </div>
                    ))}
                  </div>
                );
              })()}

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
                disabled={isOutOfStock || noMatchingVariant}
              >
                {isOutOfStock || noMatchingVariant ? (
                  <>
                    <Package className="w-5 h-5 mr-2" />
                    Stoc epuizat
                  </>
                ) : isInCart ? (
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

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
};

export default ProductDetail;
