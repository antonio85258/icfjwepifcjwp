import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, money } from '../api/client';

export function Orders() {
  const [orders, setOrders] = useState([]);
  useEffect(() => { api('/orders').then(setOrders); }, []);
  return <section><h1>Мои заказы</h1><div className="orders">{orders.map((o) => <Link to={`/orders/${o.id}`} className="order-card" key={o.id}><b>Заказ #{o.id}</b><span>{new Date(o.created_at).toLocaleString('ru-RU')}</span><strong>{money(o.total_amount)}</strong><em>{o.status} / {o.payment_status}</em></Link>)}</div></section>;
}

export function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  useEffect(() => { api(`/orders/${id}`).then(setOrder); }, [id]);
  if (!order) return <p>Загрузка...</p>;
  return <section><h1>Заказ #{order.id}</h1><div className="detail-card"><p>Статус: <b>{order.status}</b></p><p>Оплата: <b>{order.payment_status}</b></p><p>Адрес: {order.address}</p><p>Телефон: {order.phone}</p><h2>Товары</h2>{order.items.map((item) => <div className="mini-item" key={item.id}><img src={`${item.image_url}?auto=format&fit=crop&w=160&q=80`} alt={item.name}/><span>{item.name} × {item.quantity}</span><strong>{money(Number(item.price) * item.quantity)}</strong></div>)}<h2>Итого: {money(order.total_amount)}</h2></div></section>;
}
