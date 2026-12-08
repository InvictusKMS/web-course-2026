'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function TransactionForm({ transaction = null }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [type, setType] = useState(transaction?.type || 'expense');
  const [amount, setAmount] = useState(transaction?.amount ?? '');
  const [categoryId, setCategoryId] = useState(transaction?.category_id ? String(transaction.category_id) : '');
  const [description, setDescription] = useState(transaction?.description || '');
  const [date, setDate] = useState(transaction?.date || new Date().toISOString().slice(0, 10));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/categories').then((response) => response.json()).then((data) => {
      setCategories(data);
      if (!transaction) {
        const first = data.find((item) => item.type === type);
        if (first) setCategoryId(String(first.id));
      }
    }).catch(() => setError('Не удалось загрузить категории.'));
  }, []);

  const availableCategories = categories.filter((item) => item.type === type);

  useEffect(() => {
    if (availableCategories.length && !availableCategories.some((item) => String(item.id) === categoryId)) {
      setCategoryId(String(availableCategories[0].id));
    }
  }, [type, categories]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!amount || Number(amount) <= 0 || !categoryId || !date) {
      setError('Заполните обязательные поля и укажите положительную сумму.');
      return;
    }
    setSaving(true);
    try {
      const response = await fetch(transaction ? `/api/transactions/${transaction.id}` : '/api/transactions', {
        method: transaction ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(amount), type, category_id: Number(categoryId), description, date })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось сохранить операцию.');
      router.push(transaction ? `/transaction/${transaction.id}` : '/');
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return <section className="form-card">
    <Link href={transaction ? `/transaction/${transaction.id}` : '/'} className="back-link">← Назад</Link>
    <p className="eyebrow">{transaction ? 'РЕДАКТИРОВАНИЕ' : 'НОВАЯ ЗАПИСЬ'}</p>
    <h1>{transaction ? 'Изменить операцию' : 'Добавить операцию'}</h1>
    <p className="muted">Заполните информацию о движении денег.</p>
    <form onSubmit={handleSubmit} className="transaction-form">
      <label>Тип операции<div className="type-switch"><button type="button" className={type === 'expense' ? 'selected expense-selected' : ''} onClick={() => setType('expense')}>− Расход</button><button type="button" className={type === 'income' ? 'selected income-selected' : ''} onClick={() => setType('income')}>＋ Доход</button></div></label>
      <label>Сумма, BYN<input type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" required /></label>
      <label>Категория<select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} required><option value="">Выберите категорию</option>{availableCategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label>Описание <span className="optional">необязательно</span><input value={description} onChange={(event) => setDescription(event.target.value)} maxLength="200" placeholder="Например, продукты на неделю" /></label>
      <label>Дата<input type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></label>
      {error && <p className="message error-message">{error}</p>}
      <button className="button button-primary submit-button" disabled={saving}>{saving ? 'Сохраняем…' : transaction ? 'Сохранить изменения' : 'Добавить операцию'}</button>
    </form>
  </section>;
}
