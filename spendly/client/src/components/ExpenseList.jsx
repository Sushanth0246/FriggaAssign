export default function ExpenseList({ expenses, onEdit, onDelete }) {
  if (expenses.length === 0) {
    return <p className="muted center">No expenses match. Add your first one using the form.</p>;
  }
  return (
    <ul className="list">
      {expenses.map((e) => (
        <li key={e._id} className="card item">
          <div>
            <strong>{e.title}</strong>
            <p className="muted">
              {e.category}, {new Date(e.date).toLocaleDateString('en-IN')}
              {e.note && ` – ${e.note}`}
            </p>
          </div>
          <div className="item-actions">
            <span className="amount">₹{e.amount.toFixed(2)}</span>
            <button className="ghost" onClick={() => onEdit(e)}>Edit</button>
            <button className="danger" onClick={() => onDelete(e)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
