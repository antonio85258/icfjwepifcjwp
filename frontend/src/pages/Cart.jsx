import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { money } from '../api/client';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, update, remove } = useCart();
  const navigate = useNavigate();

  if (!cart.items.length) {
    return <section className="empty"><h1>Корзина пустая</h1><p>Добавьте пару кроссовок из каталога.</p><Link className="button" to="/">В каталог</Link></section>;
  }

  return (
    <section>
      <h1>Корзина</h1>
      <div className="cart-layout">
        <div className="cart-list">
          {cart.items.map((item) => (
            <div className="cart-item" key={item.id}>
              <img src={`${item.image_url}?auto=format&fit=crop&w=300&q=80`} alt={item.name} />
              <div>
                <b>{item.brand}</b>
                <h3>{item.name}</h3>
                <p>{money(item.price)} × {item.quantity}</p>
              </div>
              <input type="number" min="1" max={item.stock} value={item.quantity} onChange={(e) => update(item.product_id, Number(e.target.value))} />
              <strong>{money(item.line_total)}</strong>
              <button className="danger" onClick={() => remove(item.product_id)}>Удалить</button>
            </div>
          ))}
        </div>
        <aside className="summary">
          <h2>Итого</h2>
          <strong>{money(cart.total)}</strong>
          <button onClick={() => navigate('/checkout')}>Перейти к оплате</button>
        </aside>
      </div>
    </section>
  );
}
