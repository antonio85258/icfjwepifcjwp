import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    setError('');
    try { await login(form.email, form.password); navigate('/'); } catch (e) { setError(e.message); }
  }
  return <AuthForm title="Вход" submit={submit} form={form} setForm={setForm} error={error} loading={loading} button="Войти" footer={<p>Нет аккаунта? <Link to="/register">Зарегистрироваться</Link></p>} />;
}

export function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    setError('');
    try { await register(form.name, form.email, form.password); navigate('/'); } catch (e) { setError(e.message); }
  }
  return <AuthForm title="Регистрация" submit={submit} form={form} setForm={setForm} error={error} loading={loading} button="Создать аккаунт" footer={<p>Уже есть аккаунт? <Link to="/login">Войти</Link></p>} register />;
}

function AuthForm({ title, submit, form, setForm, error, loading, button, footer, register }) {
  return (
    <section className="auth-card">
      <h1>{title}</h1>
      <form onSubmit={submit}>
        {register && <input placeholder="Имя" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}
        <input type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder="Пароль" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <p className="alert">{error}</p>}
        <button disabled={loading}>{loading ? 'Подождите...' : button}</button>
      </form>
      {footer}
    </section>
  );
}
