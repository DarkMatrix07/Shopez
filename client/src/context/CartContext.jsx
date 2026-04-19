import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  addCartItem,
  clearCart as clearCartRequest,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../api/cart.js';
import { useAuth } from './AuthContext.jsx';

const EMPTY_CART = {
  items: [],
  totalAmount: 0,
  totalItems: 0,
};

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated, token } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [isCartLoading, setIsCartLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    }

    setIsCartLoading(true);

    try {
      const nextCart = await getCart();
      setCart(nextCart);
      return nextCart;
    } finally {
      setIsCartLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart().catch(() => {
      setCart(EMPTY_CART);
    });
  }, [refreshCart, token]);

  const addItem = useCallback(async (productId, quantity = 1) => {
    const nextCart = await addCartItem(productId, quantity);
    setCart(nextCart);
    return nextCart;
  }, []);

  const updateItem = useCallback(async (productId, quantity) => {
    const nextCart = await updateCartItem(productId, quantity);
    setCart(nextCart);
    return nextCart;
  }, []);

  const removeItem = useCallback(async (productId) => {
    const nextCart = await removeCartItem(productId);
    setCart(nextCart);
    return nextCart;
  }, []);

  const clear = useCallback(async () => {
    const nextCart = await clearCartRequest();
    setCart(nextCart);
    return nextCart;
  }, []);

  const value = useMemo(
    () => ({
      cart,
      isCartLoading,
      addItem,
      clear,
      refreshCart,
      removeItem,
      updateItem,
    }),
    [addItem, cart, clear, isCartLoading, refreshCart, removeItem, updateItem],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);

  if (!value) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return value;
}
