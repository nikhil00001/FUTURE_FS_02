import { useAuth } from '../context/AuthContext';

const FILTERS = [
  { label: 'All leads', value: '', dot: 'var(--paper-dim)' },
  { label: 'New',       value: 'new',       dot: 'var(--amber)' },
  { label: 'Contacted', value: 'contacted', dot: 'var(--clay)' },
  { label: 'Converted', value: 'converted', dot: 'var(--moss)' },
];

export default function Rail({ activeFilter, onFilter, counts, onNewLead }) {
  const { admin, logout } = useAuth();

  return (
    <nav className="rail">
      <div className="rail-brand">
        <span className="mark">▪</span>
        <h1>Mini CRM</h1>
      </div>

      <div className="rail-section-label">Inbox</div>
      <div className="rail-nav">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            className={activeFilter === f.value ? 'active' : ''}
            onClick={() => onFilter(f.value)}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="rail-dot" style={{ background: f.dot }} />
              {f.label}
            </span>
            {counts[f.value] !== undefined && (
              <span className="count">{counts[f.value]}</span>
            )}
          </button>
        ))}
      </div>

      <div className="rail-section-label">Actions</div>
      <div className="rail-nav">
        <button onClick={onNewLead}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 15, lineHeight: 1 }}>＋</span>
            Add lead manually
          </span>
        </button>
      </div>

      <div className="rail-footer">
        <div className="rail-admin">{admin?.email}</div>
        <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', padding: '8px' }} onClick={logout}>
          Sign out
        </button>
      </div>
    </nav>
  );
}
