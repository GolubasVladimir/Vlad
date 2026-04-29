import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Product } from '@/hooks/useProducts';
import type { ProductVariant } from '@/hooks/useProductVariants';
import type { BatteryOption } from '@/data/batteryOptions';
import { getNewBatteryFee } from '@/data/batteryOptions';

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: {
    id: string;
    condition: string;
    storage: string | null;
    color: string | null;
    price: number;
  };
  batteryOption?: BatteryOption;
  batteryFee?: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (
    product: Product,
    variant?: ProductVariant,
    batteryOption?: BatteryOption,
    unitPrice?: number,
    imageUrl?: string | null,
  ) => void;
  removeFromCart: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'techflip-cart';

// Identify cart line by product + variant + battery option combination
export const cartLineKey = (item: CartItem) => {
  const base = item.variant ? `${item.product.id}::${item.variant.id}` : item.product.id;
  return item.batteryOption && item.batteryOption !== 'standard'
    ? `${base}::bat-${item.batteryOption}`
    : base;
};

export const lineUnitPrice = (item: CartItem) =>
  item.product.price + (item.batteryFee ?? 0);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (
    product: Product,
    variant?: ProductVariant,
    batteryOption: BatteryOption = 'standard',
    unitPrice?: number,
    imageUrl?: string | null,
  ) => {
    // Use the scaled price provided by the caller (accounts for memory upgrade
    // pricing in the shop). Fallback to raw variant/product price.
    const basePrice =
      typeof unitPrice === 'number'
        ? unitPrice
        : variant
          ? Number(variant.price)
          : product.price;
    const batteryFee = batteryOption === 'new' ? getNewBatteryFee(basePrice) : 0;
    const resolvedImage = imageUrl ?? product.image_url;

    const newItem: CartItem = variant
      ? {
          product: {
            ...product,
            condition: variant.condition,
            storage: variant.storage,
            color: variant.color,
            price: basePrice,
            image_url: resolvedImage,
          },
          quantity: 1,
          variant: {
            id: variant.id,
            condition: variant.condition,
            storage: variant.storage,
            color: variant.color,
            price: basePrice,
          },
          batteryOption,
          batteryFee,
        }
      : { product: { ...product, price: basePrice, image_url: resolvedImage }, quantity: 1, batteryOption, batteryFee };
    const newKey = cartLineKey(newItem);
    setItems((prev) => {
      const existing = prev.find((it) => cartLineKey(it) === newKey);
      if (existing) {
        return prev.map((it) =>
          cartLineKey(it) === newKey ? { ...it, quantity: it.quantity + 1 } : it
        );
      }
      return [...prev, newItem];
    });
  };

  const removeFromCart = (key: string) => {
    setItems((prev) => prev.filter((it) => cartLineKey(it) !== key));
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(key);
      return;
    }
    setItems((prev) =>
      prev.map((it) => (cartLineKey(it) === key ? { ...it, quantity } : it))
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + lineUnitPrice(item) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
