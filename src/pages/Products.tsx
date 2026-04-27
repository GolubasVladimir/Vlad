import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Package, Search, SlidersHorizontal, X } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import ProductFilters from '@/components/ProductFilters';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useProductsWithVariants } from '@/hooks/useProductsWithVariants';
import AuthModal from '@/components/AuthModal';
import { formatPrice } from '@/lib/currency';
import { productCategories, getCategoryLabel } from '@/data/categories';

// Build category options from single source of truth
const allCategoriesOption = { id: 'all', name: 'Toate', label: 'Toate', image: '' };
const categoryOptions = [allCategoriesOption, ...productCategories];

// Map category label to database name
const getCategoryDbName = (categoryId: string): string | undefined => {
  if (categoryId === 'all') return undefined;
  const cat = productCategories.find(c => c.id === categoryId);
  return cat?.name;
};

export interface FilterState {
  priceMin: number;
  priceMax: number;
  brands: string[];
  conditions: string[];
}

const Products = () => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    priceMin: 0,
    priceMax: 100000,
    brands: [],
    conditions: [],
  });

  const { data: cards, isLoading } = useProductsWithVariants(getCategoryDbName(selectedCategoryId));

  // Get unique brands and conditions for filters (from expanded cards)
  const availableBrands = useMemo<string[]>(() => {
    if (!cards) return [];
    return [...new Set(cards.map((c) => c.product.brand))].sort();
  }, [cards]);

  const availableConditions = useMemo<string[]>(() => {
    if (!cards) return [];
    return [...new Set(cards.map((c) => c.displayCondition))];
  }, [cards]);

  // Filter cards
  const filteredCards = useMemo(() => {
    if (!cards) return [];

    const filtered = cards.filter((card) => {
      const product = card.product;

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (
          !product.name.toLowerCase().includes(query) &&
          !product.brand.toLowerCase().includes(query) &&
          !(product.description?.toLowerCase().includes(query) ?? false)
        ) {
          return false;
        }
      }

      // Price filter (use card display price = variant price when present)
      if (card.displayPrice < filters.priceMin || card.displayPrice > filters.priceMax) {
        return false;
      }

      // Brand filter
      if (filters.brands.length > 0 && !filters.brands.includes(product.brand)) {
        return false;
      }

      // Condition filter (use the card's resolved condition)
      if (filters.conditions.length > 0 && !filters.conditions.includes(card.displayCondition)) {
        return false;
      }

      return true;
    });

    // Natural sort by name then condition
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
    return [...filtered].sort((a, b) => {
      const byName = collator.compare(a.product.name, b.product.name);
      if (byName !== 0) return byName;
      return collator.compare(a.displayCondition, b.displayCondition);
    });
  }, [cards, searchQuery, filters]);

  const hasActiveFilters = 
    filters.brands.length > 0 || 
    filters.conditions.length > 0 || 
    filters.priceMin > 0 || 
    filters.priceMax < 100000;

  const clearFilters = () => {
    setFilters({
      priceMin: 0,
      priceMax: 100000,
      brands: [],
      conditions: [],
    });
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setIsAuthModalOpen(true)} />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Răsfoiește Produsele
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Descoperă dispozitive certificate pre-owned și noi la prețuri imbatabile
            </p>
          </motion.div>

          {/* Search and Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="flex flex-col sm:flex-row gap-4 mb-6"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Caută produse..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant={showFilters ? 'default' : 'outline'}
              onClick={() => setShowFilters(!showFilters)}
              className="gap-2"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filtre
              {hasActiveFilters && (
                <span className="bg-primary-foreground text-primary rounded-full w-5 h-5 text-xs flex items-center justify-center">
                  !
                </span>
              )}
            </Button>
          </motion.div>

          {/* Filters Panel */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <ProductFilters
                filters={filters}
                onFiltersChange={setFilters}
                availableBrands={availableBrands}
                availableConditions={availableConditions}
              />
            </motion.div>
          )}

          {/* Category Filter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap justify-center gap-3 mb-6"
          >
            {categoryOptions.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategoryId === category.id ? 'default' : 'outline'}
                onClick={() => setSelectedCategoryId(category.id)}
                className="rounded-full gap-2"
              >
                {category.image && (
                  <img src={category.image} alt="" className="w-5 h-5 object-contain" />
                )}
                {category.label}
              </Button>
            ))}
          </motion.div>

          {/* Active Filters Summary */}
          {(hasActiveFilters || searchQuery) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-wrap items-center gap-2 mb-6"
            >
              <span className="text-sm text-muted-foreground">Filtre active:</span>
              {searchQuery && (
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm flex items-center gap-1">
                  Căutare: "{searchQuery}"
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => setSearchQuery('')}
                  />
                </span>
              )}
              {filters.brands.map((brand) => (
                <span
                  key={brand}
                  className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm flex items-center gap-1"
                >
                  {brand}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() =>
                      setFilters({
                        ...filters,
                        brands: filters.brands.filter((b) => b !== brand),
                      })
                    }
                  />
                </span>
              ))}
              {filters.conditions.map((condition) => (
                <span
                  key={condition}
                  className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm flex items-center gap-1"
                >
                  {condition}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() =>
                      setFilters({
                        ...filters,
                        conditions: filters.conditions.filter((c) => c !== condition),
                      })
                    }
                  />
                </span>
              ))}
              {(filters.priceMin > 0 || filters.priceMax < 100000) && (
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm">
                  {formatPrice(filters.priceMin)} - {formatPrice(filters.priceMax)}
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-muted-foreground"
              >
                Șterge tot
              </Button>
            </motion.div>
          )}

          {/* Results Count */}
          {!isLoading && cards && (
            <p className="text-sm text-muted-foreground mb-4">
              Se afișează {filteredCards.length} din {cards.length} variante
            </p>
          )}

          {/* Products Grid */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredCards.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredCards.map((card, index) => (
                <ProductCard
                  key={card.cardKey}
                  product={card.product}
                  variant={card.variant}
                  displayPrice={card.displayPrice}
                  displayCondition={card.displayCondition}
                  displayStorage={card.displayStorage}
                  displayColor={card.displayColor}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-medium text-foreground mb-2">
                Nu s-au găsit produse
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || hasActiveFilters
                  ? 'Încearcă să ajustezi căutarea sau filtrele'
                  : selectedCategoryId === 'all'
                  ? 'Revino în curând pentru produse noi!'
                  : `Nu sunt ${categoryOptions.find(c => c.id === selectedCategoryId)?.label.toLowerCase() || 'produse'} disponibile momentan.`}
              </p>
              {(searchQuery || hasActiveFilters) && (
                <Button variant="outline" onClick={clearFilters}>
                  Șterge filtrele
                </Button>
              )}
            </motion.div>
          )}
        </div>
      </main>

      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default Products;
