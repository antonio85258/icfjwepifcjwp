import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuth } = useAuth();
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(false);

  async function loadCart() {
    if (!isAuth) return setCart({ items: [], total: 0 });
    setLoading(true);
    try { setCart(await api('/cart')); } finally { setLoading(false); }
  }

  useEffect(() => { loadCart(); }, [isAuth]);

  async function add(product_id, quantity = 1) {
    const updated = await api('/cart', { method: 'POST', body: JSON.stringify({ product_id, quantity }) });
    setCart(updated);
  }
  async function update(productId, quantity) {
    const updated = await api(`/cart/${productId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) });
    setCart(updated);
  }
  async function remove(productId) {
    const updated = await api(`/cart/${productId}`, { method: 'DELETE' });
    setCart(updated);
  }
  async function clear() {
    const updated = await api('/cart', { method: 'DELETE' });
    setCart(updated);
  }

  const count = cart.items.reduce((s, i) => s + Number(i.quantity), 0);
  const value = useMemo(() => ({ cart, count, loading, loadCart, add, update, remove, clear, setCart }), [cart, count, loading]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
