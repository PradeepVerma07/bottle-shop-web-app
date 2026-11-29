import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../types/shopify';

const WISHLIST_STORAGE_KEY = '@bottle_shop_wishlist_items_v1';

interface WishlistContextValue {
  wishlistProducts: Product[];
  wishlistCount: number;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  clearWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue>({
  wishlistProducts: [],
  wishlistCount: 0,
  isWishlisted: () => false,
  toggleWishlist: async () => {},
  removeFromWishlist: async () => {},
  clearWishlist: async () => {},
});

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(WISHLIST_STORAGE_KEY)
      .then((data) => {
        if (data) {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed)) {
            setWishlistProducts(parsed);
          }
        }
      })
      .catch((err) => {
        console.warn('Failed to load wishlist from storage', err);
      });
  }, []);

  const saveWishlist = async (items: Product[]) => {
    setWishlistProducts(items);
    try {
      await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn('Failed to persist wishlist', e);
    }
  };

  const isWishlisted = (productId: string): boolean => {
    return wishlistProducts.some((p) => p.id === productId);
  };

  const toggleWishlist = async (product: Product) => {
    const exists = wishlistProducts.some((p) => p.id === product.id);
    let next: Product[];
    if (exists) {
      next = wishlistProducts.filter((p) => p.id !== product.id);
    } else {
      next = [...wishlistProducts, product];
    }
    await saveWishlist(next);
  };

  const removeFromWishlist = async (productId: string) => {
    const next = wishlistProducts.filter((p) => p.id !== productId);
    await saveWishlist(next);
  };

  const clearWishlist = async () => {
    await saveWishlist([]);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistProducts,
        wishlistCount: wishlistProducts.length,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
