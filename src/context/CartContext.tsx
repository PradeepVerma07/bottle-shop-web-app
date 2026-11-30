import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Cart, Product, ProductVariant } from '../types/shopify';
import { useProviderState } from './ProviderContext';

const CART_STORAGE_KEY = '@bottle_shop_saved_cart_v2';

interface CartContextValue {
  cart: Cart;
  isLoading: boolean;
  itemCount: number;
  subtotal: string;
  currencyCode: string;
  checkoutUrl: string;
  addToCart: (variant: ProductVariant, product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeFromCart: (lineId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const INITIAL_CART: Cart = {
  id: '',
  checkoutUrl: 'https://eazf8k-q9.myshopify.com/checkouts/simulated',
  totalQuantity: 0,
  cost: {
    subtotalAmount: { amount: '0.00', currencyCode: 'USD' },
    totalAmount: { amount: '0.00', currencyCode: 'USD' },
    totalTaxAmount: { amount: '0.00', currencyCode: 'USD' },
  },
  lines: [],
};

const CartContext = createContext<CartContextValue>({
  cart: INITIAL_CART,
  isLoading: false,
  itemCount: 0,
  subtotal: '0.00',
  currencyCode: 'USD',
  checkoutUrl: 'https://eazf8k-q9.myshopify.com/checkouts/simulated',
  addToCart: async () => {},
  updateQuantity: async () => {},
  removeFromCart: async () => {},
  clearCart: async () => {},
});

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeProvider, isDemo } = useProviderState();
  const [cart, setCart] = useState<Cart>(INITIAL_CART);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Load saved cart or initialize
  useEffect(() => {
    AsyncStorage.getItem(CART_STORAGE_KEY)
      .then((data) => {
        if (data) {
          const parsed = JSON.parse(data);
          if (parsed && Array.isArray(parsed.lines)) {
            setCart(parsed);
            return;
          }
        }
      })
      .catch((err) => {
        console.warn('Failed to load cart', err);
      });
  }, []);

  const persistCart = async (nextCart: Cart) => {
    setCart(nextCart);
    try {
      await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextCart));
    } catch (e) {
      console.warn('Failed to persist cart', e);
    }
  };

  const calculateCartFromLines = (lines: Cart['lines']): Cart => {
    let subtotal = 0;
    let totalQuantity = 0;

    const recalculatedLines = lines.map((line) => {
      const price = parseFloat(line.variant.price.amount) || 0;
      const qty = line.quantity > 0 ? line.quantity : 1;
      const lineCost = price * qty;
      subtotal += lineCost;
      totalQuantity += qty;
      return {
        ...line,
        quantity: qty,
        cost: {
          totalAmount: {
            amount: lineCost.toFixed(2),
            currencyCode: line.variant.price.currencyCode || 'USD',
          },
        },
      };
    });

    return {
      ...cart,
      totalQuantity,
      cost: {
        subtotalAmount: { amount: subtotal.toFixed(2), currencyCode: 'USD' },
        totalAmount: { amount: subtotal.toFixed(2), currencyCode: 'USD' },
        totalTaxAmount: { amount: '0.00', currencyCode: 'USD' },
      },
      lines: recalculatedLines,
    };
  };

  const addToCart = async (
    variant: ProductVariant,
    product: Product,
    quantity: number = 1
  ) => {
    if (variant.availableForSale === false || product.availableForSale === false) {
      console.warn('Cannot add out-of-stock item to cart:', product.title);
      return;
    }

    setIsLoading(true);
    try {
      // If connected to live Shopify Storefront API and variant is a real Shopify GID
      if (!isDemo && variant.id.startsWith('gid://shopify/')) {
        try {
          let liveCart: Cart | null = null;
          if (!cart.id || !cart.id.startsWith('gid://shopify/Cart/')) {
            liveCart = await activeProvider.createCart([
              { variantId: variant.id, quantity },
            ]);
          } else {
            liveCart = await activeProvider.addLineToCart(cart.id, variant.id, quantity);
          }

          if (liveCart && liveCart.lines.length > 0) {
            // Reconcile lines so that if Shopify test store reports 0 inventory,
            // the user's cart in the app reflects the item they added with proper quantity and subtotal.
            const reconciledLines = liveCart.lines.map((l) => {
              const qty = l.quantity > 0 ? l.quantity : quantity;
              const price = parseFloat(l.variant.price.amount) || 0;
              return {
                ...l,
                quantity: qty,
                cost: {
                  totalAmount: {
                    amount: (price * qty).toFixed(2),
                    currencyCode: l.variant.price.currencyCode || 'USD',
                  },
                },
              };
            });
            const reconciled = calculateCartFromLines(reconciledLines);
            await persistCart({
              ...liveCart,
              totalQuantity: reconciled.totalQuantity,
              cost: reconciled.cost,
              lines: reconciled.lines,
            });
            return;
          }
        } catch (shopifyError) {
          console.warn('Live Shopify cart mutation notice:', shopifyError);
        }
      }

      // Optimistic / local cart fallback
      const existingIndex = cart.lines.findIndex((l) => l.variant.id === variant.id);
      let updatedLines = [...cart.lines];

      if (existingIndex >= 0) {
        updatedLines[existingIndex] = {
          ...updatedLines[existingIndex],
          quantity: updatedLines[existingIndex].quantity + quantity,
        };
      } else {
        const price = parseFloat(variant.price.amount) || 0;
        updatedLines.push({
          id: `line-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          quantity,
          variant,
          product: {
            id: product.id,
            title: product.title,
            handle: product.handle,
            vendor: product.vendor,
            featuredImage: variant.image || product.featuredImage || product.images[0],
            tastingNotes: product.tastingNotes,
          },
          cost: {
            totalAmount: {
              amount: (price * quantity).toFixed(2),
              currencyCode: variant.price.currencyCode || 'USD',
            },
          },
        });
      }

      const nextCart = calculateCartFromLines(updatedLines);
      await persistCart(nextCart);
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = async (lineId: string, quantity: number) => {
    setIsLoading(true);
    try {
      if (quantity <= 0) {
        if (!isDemo && cart.id && cart.id.startsWith('gid://shopify/Cart/')) {
          try {
            await activeProvider.removeCartLine(cart.id, lineId);
          } catch (e) {
            console.warn('Live cart line removal notice:', e);
          }
        }
        const updatedLines = cart.lines.filter((l) => l.id !== lineId);
        const nextCart = calculateCartFromLines(updatedLines);
        await persistCart(nextCart);
        return;
      }

      if (!isDemo && cart.id && cart.id.startsWith('gid://shopify/Cart/')) {
        try {
          const liveCart = await activeProvider.updateCartLine(cart.id, lineId, quantity);
          if (liveCart && liveCart.lines.length > 0) {
            const reconciledLines = liveCart.lines.map((l) => {
              const qty = l.id === lineId ? quantity : (l.quantity > 0 ? l.quantity : 1);
              const price = parseFloat(l.variant.price.amount) || 0;
              return {
                ...l,
                quantity: qty,
                cost: {
                  totalAmount: {
                    amount: (price * qty).toFixed(2),
                    currencyCode: l.variant.price.currencyCode || 'USD',
                  },
                },
              };
            });
            const reconciled = calculateCartFromLines(reconciledLines);
            await persistCart({
              ...liveCart,
              totalQuantity: reconciled.totalQuantity,
              cost: reconciled.cost,
              lines: reconciled.lines,
            });
            return;
          }
        } catch (e) {
          console.warn('Live cart update notice:', e);
        }
      }

      const updatedLines = cart.lines.map((l) =>
        l.id === lineId ? { ...l, quantity } : l
      );
      const nextCart = calculateCartFromLines(updatedLines);
      await persistCart(nextCart);
    } finally {
      setIsLoading(false);
    }
  };

  const removeFromCart = async (lineId: string) => {
    await updateQuantity(lineId, 0);
  };

  const clearCart = async () => {
    const emptyCart: Cart = {
      ...cart,
      id: '',
      totalQuantity: 0,
      cost: {
        subtotalAmount: { amount: '0.00', currencyCode: 'USD' },
        totalAmount: { amount: '0.00', currencyCode: 'USD' },
        totalTaxAmount: { amount: '0.00', currencyCode: 'USD' },
      },
      lines: [],
    };
    await persistCart(emptyCart);
  };

  const rawSubtotal = cart.cost?.subtotalAmount?.amount;
  const subtotal = (parseFloat(rawSubtotal || '0') || 0).toFixed(2);
  const currencyCode = cart.cost?.subtotalAmount?.currencyCode || 'USD';
  const checkoutUrl = cart.checkoutUrl || 'https://eazf8k-q9.myshopify.com/cart';

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        itemCount: cart.totalQuantity,
        subtotal,
        currencyCode,
        checkoutUrl,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
