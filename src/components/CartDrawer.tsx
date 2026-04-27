import { useState } from 'react';
import { ShoppingCart, Trash2, Plus, Minus, Package, Loader2, Award, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { useCart, cartLineKey, lineUnitPrice } from '@/contexts/CartContext';
import { getBatteryInfo } from '@/data/batteryOptions';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { formatPrice } from '@/lib/currency';
import { useLoyalty } from '@/hooks/useLoyalty';

interface CartDrawerProps {
  onAuthRequired?: () => void;
}

const CartDrawer = ({ onAuthRequired }: CartDrawerProps) => {
  const { items, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice } = useCart();
  const { user } = useAuth();
  const { data: loyalty } = useLoyalty();
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const discountPct = loyalty?.discount_percent ?? 0;
  const discountAmount = (totalPrice * discountPct) / 100;
  const finalPrice = totalPrice - discountAmount;

  const handleCheckout = async () => {
    if (items.length === 0) {
      toast.error('Coșul tău este gol');
      return;
    }

    if (!user) {
      setIsOpen(false);
      onAuthRequired?.();
      toast.info('Trebuie să te autentifici pentru a finaliza comanda');
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: {
          items: items.map((item) => ({
            product: {
              id: item.product.id,
              name: item.product.name,
              price: item.product.price,
              image_url: item.product.image_url,
              brand: item.product.brand,
              category: item.product.category,
              condition: item.product.condition,
              storage: item.product.storage,
              color: item.product.color,
            },
            quantity: item.quantity,
            variant_id: item.variant?.id,
            battery_option: item.batteryOption ?? 'standard',
            battery_fee: item.batteryFee ?? 0,
          })),
          customerEmail: user?.email,
          loyaltyDiscountPercent: discountPct,
        },
      });

      if (error) throw error;

      if (data?.url) {
        // Open Stripe Checkout in new tab
        window.open(data.url, '_blank');
      } else {
        throw new Error('Nu s-a primit URL-ul de checkout');
      }
    } catch (error: unknown) {
      console.error('Checkout error:', error);
      toast.error(error instanceof Error ? error.message : 'Eroare la inițierea plății');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <ShoppingCart className="w-5 h-5" />
          {totalItems > 0 && (
            <Badge
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
              variant="default"
            >
              {totalItems}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            Coș de Cumpărături ({totalItems})
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Package className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">Coșul tău este gol</h3>
              <p className="text-muted-foreground">Răsfoiește produsele și adaugă articole în coș</p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const key = cartLineKey(item);
                return (
                <div key={key} className="flex gap-4 p-4 bg-muted/30 rounded-xl">
                  <div className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                    {item.product.image_url ? (
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-full h-full object-contain rounded-lg"
                      />
                    ) : (
                      <Package className="w-8 h-8 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground truncate">{item.product.name}</h4>
                    <p className="text-sm text-muted-foreground">{item.product.brand}</p>
                    {(item.product.storage || item.product.color || item.product.condition) && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {[item.product.condition, item.product.storage, item.product.color]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    )}
                    {item.batteryOption && item.batteryOption !== 'standard' && (
                      <p className="text-xs text-primary mt-0.5 font-medium">
                        🔋 {getBatteryInfo(item.batteryOption).label}
                        {item.batteryFee ? ` (+${formatPrice(item.batteryFee)})` : ''}
                      </p>
                    )}
                    <p className="font-semibold text-foreground mt-1">
                      {formatPrice(lineUnitPrice(item))}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => removeFromCart(key)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(key, item.quantity - 1)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(key, item.quantity + 1)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <SheetFooter className="flex-col gap-4 sm:flex-col">
            <Separator />

            {/* Loyalty progress */}
            {user && loyalty && (
              <div className="w-full p-3 rounded-lg bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Award className="w-4 h-4 text-primary" />
                    {discountPct > 0 ? `Discount loialitate -${discountPct}% activ` : 'Program loialitate'}
                  </span>
                  {discountPct > 0 && (
                    <span className="font-bold text-primary">-{formatPrice(discountAmount)}</span>
                  )}
                </div>
                {loyalty.current_level < 3 && (
                  <>
                    <Progress
                      value={Math.min(100, (loyalty.total_transactions / loyalty.next_threshold) * 100)}
                      className="h-1.5"
                    />
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      Încă <span className="font-medium text-foreground">{loyalty.transactions_until_next}</span> tranzacții până la
                      <span className="font-medium text-foreground">
                        {loyalty.next_threshold === 100 ? ' 10%' : loyalty.next_threshold === 150 ? ' 15%' : ' 5%'}
                      </span> discount
                    </p>
                  </>
                )}
              </div>
            )}

            <div className="flex justify-between items-center w-full">
              <div>
                <span className="text-lg font-medium text-foreground block">Total:</span>
                {discountPct > 0 && (
                  <span className="text-xs text-muted-foreground line-through">{formatPrice(totalPrice)}</span>
                )}
              </div>
              <span className="text-2xl font-bold text-foreground">{formatPrice(finalPrice)}</span>
            </div>
            <div className="flex gap-3 w-full">
              <Button variant="outline" className="flex-1" onClick={clearCart}>
                Golește Coșul
              </Button>
              <Button
                variant="hero"
                className="flex-1"
                onClick={handleCheckout}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Se procesează...
                  </>
                ) : (
                  'Finalizează Comanda'
                )}
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;
