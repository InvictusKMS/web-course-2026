'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import TransactionForm from './TransactionForm';

const money = (value) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'BYN' }).format(value);

export default function TransactionDetails({ id }) {
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    fetch(`/api/transactions/${id}`).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось загрузить операцию.');
      setTransaction(data);
    }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [id]);

  async function deleteTransaction() {
    if (!window.confirm('Удалить эту транзакцию?')) return;
    const response = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
    if (response.ok) window.location.href = '/';
    else setError('Не удалось удалить транзакцию.');
  }

  if (loading) return <div className="form-card">Загружаем операцию…</div>;
  if (error && !transaction) return <div className="form-card"><p className="message error-message">{error}</p><Link href="/" className="button button-secondary">На главную</Link></div>;
  if (editing) return <TransactionForm transaction={transaction} />;

  return <section className="form-card detail-card">
    <Link href="/" className="back-link">← Все операции</Link>
    <p className="eyebrow">ТРАНЗАКЦИЯ №{transaction.id}</p>
    <div className={`detail-amount ${transaction.type}`}>{transaction.type === 'income' ? '+' : '−'}{money(transaction.amount)}</div>
    <span className={`status-pill ${transaction.type}`}>{transaction.type === 'income' ? 'Доход' : 'Расход'}</span>
    <div className="detail-table">
      <div><span>Категория</span><strong>{transaction.category_name}</strong></div>
      <div><span>Описание</span><strong>{transaction.description || 'Не указано'}</strong></div>
      <div><span>Дата</span><strong>{new Date(`${transaction.date}T00:00:00`).toLocaleDateString('ru-RU')}</strong></div>
      <div><span>ID</span><strong>#{transaction.id}</strong></div>
    </div>
    {error && <p className="message error-message">{error}</p>}
    <div className="detail-actions"><button className="button button-primary" onClick={() => setEditing(true)}>Редактировать</button><button className="button button-danger" onClick={deleteTransaction}>Удалить</button></div>
  </section>;
}
