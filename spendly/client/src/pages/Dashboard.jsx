import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import ExpenseForm, { CATEGORIES } from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';
import Summary from '../components/Summary';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({ category: 'All', from: '', to: '' });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [list, sum] = await Promise.all([api.listExpenses(filters), api.summary(filters)]);
      setExpenses(list.expenses);
      setSummary(sum);
      setError('');
    } catch (err) {
      if (err.status === 401) logout();
      else setError(err.message);
    }
  }, [filters, logout]);

  useEffect(() => { load(); }, [load]);

  const save = async (data) => {
    if (editing) await api.updateExpense(editing._id, data);
    else await api.createExpense(data);
    setEditing(null);
    await load();
  };

  const remove = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await api.deleteExpense(expense._id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const setFilter = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  return (
    <div className="layout">
      <header>
        <h1 className="brand">Spendly</h1>
        <div className="row">
          <span className="muted">Hi, {user.name}</span>
          <button className="ghost" onClick={logout}>Log out</button>
        </div>
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="grid">
        <aside className="stack">
          <ExpenseForm editing={editing} onSubmit={save} onCancel={() => setEditing(null)} />
          <Summary summary={summary} />
        </aside>

        <section className="stack">
          <div className="card row filters">
            <label>Category
              <select value={filters.category} onChange={setFilter('category')}>
                <option>All</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label>From<input type="date" value={filters.from} onChange={setFilter('from')} /></label>
            <label>To<input type="date" value={filters.to} onChange={setFilter('to')} /></label>
          </div>
          <ExpenseList expenses={expenses} onEdit={setEditing} onDelete={remove} />
        </section>
      </div>
    </div>
  );
}
