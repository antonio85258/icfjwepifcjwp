import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { money } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { isAuth } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();

  const buy = async () => {
    if (!isAuth) return navigate('/login');
    await add(product.id, 1);
  };

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="image-wrap">
        <img src={`${product.image_url}?auto=format&fit=crop&w=900&q=80`} alt={product.name} loading="lazy" />
      </Link>
      <div className="product-body">
        <div className="product-meta"><span>{product.brand}</span><span>Размеры {product.size_range || '—'}</span></div>
        <Link to={`/product/${product.id}`} className="product-title">{product.name}</Link>
        <p>{product.description}</p>
        <div className="product-bottom">
          <strong>{money(product.price)}</strong>
          <button onClick={buy} disabled={product.stock <= 0}><ShoppingCart size={18}/> В корзину</button>
        </div>
      </div>
    </article>
  );
}
