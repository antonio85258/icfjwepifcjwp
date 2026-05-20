import React, { useEffect, useState } from 'react';
import { api, money } from '../api/client';

const emptyProduct = { name: '', brand: '', description: '', price: '', size_range: '', stock: 0, image_url: '' };

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    setProducts(await api('/products'));
    setOrders(await api('/orders'));
  }
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      const method = editing ? 'PUT' : 'POST';
      const path = editing ? `/products/${editing}` : '/products';
      await api(path, { method, body: JSON.stringify(form) });
      setForm(emptyProduct); setEditing(null); load();
    } catch (e) { setError(e.message); }
  }

  function edit(p) { setEditing(p.id); setForm({ ...p, price: Number(p.price) }); }
  async function del(id) { if (confirm('Удалить товар?')) { await api(`/products/${id}`, { method: 'DELETE' }); load(); } }
  async function changeStatus(id, status) { await api(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); load(); }

  return (
    <section className="admin">
      <h1>Админ-панель</h1>
      <div className="admin-grid">
        <form className="detail-card" onSubmit={save}>
          <h2>{editing ? 'Редактировать товар' : 'Добавить товар'}</h2>
          <input placeholder="Название" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input placeholder="Бренд" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} required />
          <textarea placeholder="Описание" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input type="number" placeholder="Цена" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
          <input placeholder="Размеры" value={form.size_range || ''} onChange={(e) => setForm({ ...form, size_range: e.target.value })} />
          <input type="number" placeholder="Остаток" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          <input placeholder="URL картинки" value={form.image_url || ''} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
          {error && <p className="alert">{error}</p>}
          <button>{editing ? 'Сохранить' : 'Добавить'}</button>
        </form>
        <div className="detail-card">
          <h2>Заказы</h2>
          {orders.map((o) => <div className="admin-order" key={o.id}><b>#{o.id} {o.customer_name || ''}</b><span>{money(o.total_amount)}</span><select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}><option value="created">created</option><option value="processing">processing</option><option value="shipped">shipped</option><option value="completed">completed</option><option value="cancelled">cancelled</option></select></div>)}
        </div>
      </div>
      <h2>Товары</h2>
      <div className="admin-products">{products.map((p) => <div className="admin-product" key={p.id}><img src={`${p.image_url}?auto=format&fit=crop&w=120&q=80`} /><span>{p.brand} — {p.name}</span><b>{money(p.price)}</b><button onClick={() => edit(p)}>Править</button><button className="danger" onClick={() => del(p.id)}>Удалить</button></div>)}</div>
    </section>
  );
}
