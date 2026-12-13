import { useEffect, useState } from 'react';

export const CATEGORIES = ['Food', 'Transport', 'Study', 'Entertainment', 'Health', 'Bills', 'Other'];
const today = () => new Date().toISOString().slice(0, 10);
const empty = { title: '', amount: '', category: 'Food', date: today(), note: '' };

export default function ExpenseForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setForm(editing ? { ...editing, date: editing.date.slice(0, 10), note: editing.note || '' } : empty);
    setError('');
  }, [editing]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { title, amount, category, date, note } = form;
      await onSubmit({ title, amount, category, date, note });
      if (!editing) setForm(empty);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card stack">
      <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>
      <label>Title<input value={form.title} onChange={set('title')} maxLength={100} required /></label>
      <div className="row">
        <label>Amount (₹)<input type="number" step="0.01" min="0.01" value={form.amount} onChange={set('amount')} required /></label>
        <label>Date<input type="date" value={form.date} onChange={set('date')} required /></label>
      </div>
      <label>Category
        <select value={form.category} onChange={set('category')}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>Note<input value={form.note} onChange={set('note')} maxLength={300} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button disabled={busy}>{editing ? 'Save changes' : 'Add expense'}</button>
        {editing && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
