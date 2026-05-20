import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, money } from '../api/client';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, setCart } = useCart();
  const [form, setForm] = useState({ address: '', phone: '', payment_method: 'card', card_number: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const order = await api('/orders', { method: 'POST', body: JSON.stringify(form) });
      setCart({ items: [], total: 0 });
      navigate(`/orders/${order.id}`);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }

  return (
    <section className="checkout">
      <form className="checkout-form" onSubmit={submit}>
        <h1>Оформление заказа</h1>
        <label>Адрес доставки<input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Город, улица, дом, квартира" /></label>
        <label>Телефон<input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+7..." /></label>
        <label>Способ оплаты<select value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}><option value="card">Картой онлайн</option><option value="cash">При получении</option></select></label>
        {form.payment_method === 'card' && <label>Номер карты для демо<input value={form.card_number} onChange={(e) => setForm({ ...form, card_number: e.target.value })} placeholder="4242 4242 4242 4242" /></label>}
        <p className="muted">Это демо-оплата. Деньги не списываются.</p>
        {error && <p className="alert">{error}</p>}
        <button disabled={loading || !cart.items.length}>{loading ? 'Оформляем...' : `Оплатить ${money(cart.total)}`}</button>
      </form>
      <aside className="summary"><h2>Ваш заказ</h2>{cart.items.map((i) => <p key={i.id}>{i.name} × {i.quantity}</p>)}<strong>{money(cart.total)}</strong></aside>
    </section>
  );
}
