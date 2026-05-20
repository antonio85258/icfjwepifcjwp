import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, money } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Product() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuth } = useAuth();
  const { add } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => { api(`/products/${id}`).then(setProduct); }, [id]);
  if (!product) return <p>Загрузка...</p>;

  async function handleAdd() {
    if (!isAuth) return navigate('/login');
    await add(product.id, quantity);
    navigate('/cart');
  }

  return (
    <section className="product-page">
      <img src={`${product.image_url}?auto=format&fit=crop&w=1200&q=80`} alt={product.name} />
      <div className="detail-card">
        <span className="badge">{product.brand}</span>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <ul>
          <li>Размеры: {product.size_range}</li>
          <li>В наличии: {product.stock} шт.</li>
        </ul>
        <strong className="big-price">{money(product.price)}</strong>
        <div className="row">
          <input type="number" min="1" max={product.stock} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
          <button onClick={handleAdd}>Добавить в корзину</button>
        </div>
      </div>
    </section>
  );
}
