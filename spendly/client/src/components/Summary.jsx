const fmt = (n) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Summary({ summary }) {
  if (!summary) return null;
  const max = Math.max(...summary.byCategory.map((c) => c.total), 1);
  return (
    <section className="card">
      <p className="muted">Total spent</p>
      <p className="total">{fmt(summary.total)}</p>
      <p className="muted">{summary.count} expense{summary.count === 1 ? '' : 's'}</p>
      <ul className="bars">
        {summary.byCategory.map((c) => (
          <li key={c.category}>
            <span>{c.category}</span>
            <div className="bar"><div style={{ width: `${(c.total / max) * 100}%` }} /></div>
            <span>{fmt(c.total)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
