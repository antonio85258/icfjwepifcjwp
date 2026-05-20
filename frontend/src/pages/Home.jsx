import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [filters, setFilters] = useState({ q: '', brand: '', sort: 'new' });
  const [error, setError] = useState('');

  useEffect(() => { api('/products/brands').then(setBrands).catch(() => null); }, []);
  useEffect(() => {
    const params = new URLSearchParams(filters).toString();
    api(`/products?${params}`).then(setProducts).catch((e) => setError(e.message));
  }, [filters]);

  return (
    <>
      <section className="hero">
        <div>
          <span className="badge">новая коллекция</span>
          <h1>Кроссовки для города, спорта и каждого дня</h1>
          <p>Выбирай Nike, Adidas, Puma и New Balance. Быстрая корзина, оформление заказа и демо-оплата.</p>
        </div>
      </section>

      <section className="filters">
        <input placeholder="Поиск по названию или бренду" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        <select value={filters.brand} onChange={(e) => setFilters({ ...filters, brand: e.target.value })}>
          <option value="">Все бренды</option>
          {brands.map((brand) => <option key={brand}>{brand}</option>)}
        </select>
        <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
          <option value="new">Сначала новые</option>
          <option value="price_asc">Сначала дешевле</option>
          <option value="price_desc">Сначала дороже</option>
          <option value="name">По названию</option>
        </select>
      </section>

      {error && <p className="alert">{error}</p>}
      <section className="grid">
        {products.map((product) => <ProductCard key={product.id} product={product} />)}
      </section>
    </>
  );
}
