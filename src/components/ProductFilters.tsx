import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import type { FilterState } from '@/pages/Products';
import { formatPrice } from '@/lib/currency';

interface ProductFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  availableBrands: string[];
  availableConditions: string[];
}

const conditionLabels: Record<string, string> = {
  new: 'Nou',
  'like-new': 'Ca Nou',
  excellent: 'Excelent',
  good: 'Bun',
  used: 'Folosit',
};

// Always show all standard conditions in the filter, even if no product
// currently has that condition — so buyers can browse by state consistently.
const ALL_CONDITIONS = ['new', 'like-new', 'excellent', 'good', 'used'];

const ProductFilters = ({
  filters,
  onFiltersChange,
  availableBrands,
  availableConditions,
}: ProductFiltersProps) => {
  const handlePriceChange = (values: number[]) => {
    onFiltersChange({
      ...filters,
      priceMin: values[0],
      priceMax: values[1],
    });
  };

  const toggleBrand = (brand: string) => {
    const newBrands = filters.brands.includes(brand)
      ? filters.brands.filter((b) => b !== brand)
      : [...filters.brands, brand];
    onFiltersChange({ ...filters, brands: newBrands });
  };

  const toggleCondition = (condition: string) => {
    const newConditions = filters.conditions.includes(condition)
      ? filters.conditions.filter((c) => c !== condition)
      : [...filters.conditions, condition];
    onFiltersChange({ ...filters, conditions: newConditions });
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Price Range */}
          <div>
            <Label className="text-sm font-medium mb-4 block">
              Interval Preț: {formatPrice(filters.priceMin)} - {formatPrice(filters.priceMax)}
            </Label>
            <Slider
              min={0}
              max={100000}
              step={500}
              value={[filters.priceMin, filters.priceMax]}
              onValueChange={handlePriceChange}
              className="mt-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>0 MDL</span>
              <span>100.000 MDL</span>
            </div>
          </div>

          {/* Brands */}
          <div>
            <Label className="text-sm font-medium mb-4 block">Mărci</Label>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {availableBrands.map((brand) => (
                <div key={brand} className="flex items-center space-x-2">
                  <Checkbox
                    id={`brand-${brand}`}
                    checked={filters.brands.includes(brand)}
                    onCheckedChange={() => toggleBrand(brand)}
                  />
                  <Label
                    htmlFor={`brand-${brand}`}
                    className="text-sm font-normal cursor-pointer"
                  >
                    {brand}
                  </Label>
                </div>
              ))}
              {availableBrands.length === 0 && (
                <p className="text-sm text-muted-foreground">Nu sunt mărci disponibile</p>
              )}
            </div>
          </div>

          {/* Conditions */}
          <div>
            <Label className="text-sm font-medium mb-4 block">Stare</Label>
            <div className="space-y-2">
              {(() => {
                const merged = Array.from(new Set([...ALL_CONDITIONS, ...availableConditions]));
                return merged.map((condition) => (
                  <div key={condition} className="flex items-center space-x-2">
                    <Checkbox
                      id={`condition-${condition}`}
                      checked={filters.conditions.includes(condition)}
                      onCheckedChange={() => toggleCondition(condition)}
                    />
                    <Label
                      htmlFor={`condition-${condition}`}
                      className="text-sm font-normal cursor-pointer capitalize"
                    >
                      {conditionLabels[condition] || condition}
                    </Label>
                  </div>
                ));
              })()}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductFilters;
