import { useState } from 'react';
import api from '../api/client';

export default function AddLeadModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '', source: 'Manual Entry' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function set(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/leads', form);
      onCreated(data.lead);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create lead.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="drawer-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer">
        <div className="drawer-head">
          <h3>Add lead</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <p className="drawer-meta" style={{ marginBottom: 24 }}>Manually enter a new contact.</p>

        <form style={{ display: 'flex', flexDirection: 'column', gap: 16 }} onSubmit={handleSubmit}>
          <div className="field">
            <label>Full name *</label>
            <input value={form.name} onChange={set('name')} required placeholder="Jane Doe" autoFocus />
          </div>
          <div className="field">
            <label>Email *</label>
            <input type="email" value={form.email} onChange={set('email')} required placeholder="jane@example.com" />
          </div>
          <div className="field">
            <label>Phone</label>
            <input value={form.phone} onChange={set('phone')} placeholder="+91 99999 00000" />
          </div>
          <div className="field">
            <label>Source</label>
            <input value={form.source} onChange={set('source')} placeholder="Referral, LinkedIn…" />
          </div>
          <div className="field">
            <label>Message / notes</label>
            <textarea value={form.message} onChange={set('message')} rows={4} placeholder="What are they looking for?" style={{ background: 'var(--ink)', border: '1px solid var(--line)', borderRadius: 'var(--radius-sm)', padding: '10px 12px', color: 'var(--paper)', resize: 'vertical' }} />
          </div>

          {error && <p className="error-text">{error}</p>}

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Adding…' : 'Add lead'}
            </button>
            <button className="btn" type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
