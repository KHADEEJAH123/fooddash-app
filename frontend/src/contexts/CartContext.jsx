import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import client from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);
  const [itemCount, setItemCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user || user.role !== 'CUSTOMER') return;
    try {
      setLoading(true);
      const { data } = await client.get('/cart');
      setCart(data.data);
      setItemCount(data.data.itemCount || 0);
    } catch { } finally { setLoading(false); }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addItem = async (foodItemId, quantity = 1) => {
    const { data } = await client.post('/cart', { foodItemId, quantity });
    setCart(data.data); setItemCount(data.data.itemCount || 0);
    return data.data;
  };

  const updateItem = async (cartItemId, quantity) => {
    const { data } = await client.put(`/cart/items/${cartItemId}`, { quantity });
    setCart(data.data); setItemCount(data.data.itemCount || 0);
  };

  const removeItem = async (cartItemId) => {
    const { data } = await client.delete(`/cart/items/${cartItemId}`);
    setCart(data.data); setItemCount(data.data.itemCount || 0);
  };

  const clearCart = async () => {
    await client.delete('/cart');
    setCart(null); setItemCount(0);
  };

  return <CartContext.Provider value={{ cart, itemCount, loading, addItem, updateItem, removeItem, clearCart, fetchCart }}>{children}</CartContext.Provider>;
}

export function useCart() { return useContext(CartContext); }
