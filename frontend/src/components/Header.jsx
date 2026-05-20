import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  return (
    <header className="header">
      <Link to="/" className="logo">KROSS<span>STORE</span></Link>
      <nav>
        <NavLink to="/">Каталог</NavLink>
        {user && <NavLink to="/orders">Заказы</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin">Админка</NavLink>}
      </nav>
      <div className="header-actions">
        <Link className="cart-link" to="/cart"><ShoppingBag size={20} /> <b>{count}</b></Link>
        {user ? (
          <button className="ghost" onClick={logout}><LogOut size={18} /> {user.name}</button>
        ) : (
          <Link className="ghost" to="/login"><User size={18} /> Войти</Link>
        )}
      </div>
    </header>
  );
}
