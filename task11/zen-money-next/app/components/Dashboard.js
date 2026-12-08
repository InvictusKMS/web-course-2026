'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

const money = (value) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'BYN' }).format(value);
const dateText = (value) => new Date(`${value}T00:00:00`).toLocaleDateString('ru-RU');

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadData() {
    setLoading(true);
    try {
      const [transactionsResponse, categoriesResponse] = await Promise.all([
        fetch('/api/transactions'), fetch('/api/categories')
      ]);
      if (!transactionsResponse.ok || !categoriesResponse.ok) throw new Error('Не удалось загрузить данные.');
      setTransactions(await transactionsResponse.json());
      setCategories(await categoriesResponse.json());
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  const totals = useMemo(() => {
    const income = transactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
    const expense = transactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
    return { income, expense, balance: income - expense };
  }, [transactions]);

  const filtered = transactions.filter((item) =>
    (type === 'all' || item.type === type) && (category === 'all' || String(item.category_id) === category)
  );

  return (
    <main className="page-shell">
      <header className="topbar">
        <Link href="/" className="brand"><span className="brand-mark">z</span> zen-money</Link>
        <Link href="/add" className="button button-primary">＋ Добавить транзакцию</Link>
      </header>

      <section className="welcome-row">
        <div><p className="eyebrow">ЛИЧНЫЕ ФИНАНСЫ</p><h1>Ваши финансы<br />под контролем.</h1><p className="muted">Простой обзор доходов и расходов.</p></div>
        <div className="welcome-note"><span>✳</span><p>Маленькие шаги сегодня —<br />больше ясности завтра.</p></div>
      </section>

      <section className="summary-grid">
        <article className="summary-card balance-card"><p>Общий баланс</p><strong>{money(totals.balance)}</strong><span>Доходы минус расходы</span></article>
        <article className="summary-card"><p>Доходы</p><strong className="income-text">+{money(totals.income)}</strong><span>Всего поступило</span></article>
        <article className="summary-card"><p>Расходы</p><strong className="expense-text">−{money(totals.expense)}</strong><span>Всего потрачено</span></article>
      </section>

      <section className="transactions-section">
        <div className="section-heading"><div><p className="eyebrow">ИСТОРИЯ</p><h2>Последние операции</h2></div><span className="count-pill">{filtered.length} операций</span></div>
        <div className="filters">
          <div className="segmented"><button className={type === 'all' ? 'active' : ''} onClick={() => setType('all')}>Все</button><button className={type === 'income' ? 'active' : ''} onClick={() => setType('income')}>Доходы</button><button className={type === 'expense' ? 'active' : ''} onClick={() => setType('expense')}>Расходы</button></div>
          <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Фильтр по категории"><option value="all">Все категории</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
        </div>
        {error && <p className="message error-message">{error}</p>}
        {loading ? <div className="empty-state">Загружаем операции…</div> : filtered.length === 0 ? <div className="empty-state"><span>◎</span><h3>Пока нет операций</h3><p>Добавьте первую транзакцию, чтобы увидеть статистику.</p><Link href="/add" className="text-link">Добавить операцию →</Link></div> : (
          <div className="transaction-list">{filtered.map((item) => <Link href={`/transaction/${item.id}`} className="transaction-row" key={item.id}>
            <span className={`transaction-icon ${item.type}`}>{item.type === 'income' ? '↙' : '↗'}</span>
            <span className="transaction-main"><strong>{item.description || item.category_name}</strong><small>{item.category_name} · {dateText(item.date)}</small></span>
            <strong className={item.type === 'income' ? 'income-text amount' : 'expense-text amount'}>{item.type === 'income' ? '+' : '−'}{money(item.amount)}</strong><span className="row-arrow">›</span>
          </Link>)}</div>
        )}
      </section>
      <footer className="footer-note">ZEN-MONEY <span>·</span> УЧЁТ ФИНАНСОВ БЕЗ ЛИШНЕГО</footer>
    </main>
  );
}
