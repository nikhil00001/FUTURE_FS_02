import { useState } from 'react';
import api from '../api/client';
import StatusStamp from './StatusStamp';

const STATUSES = ['new', 'contacted', 'converted'];

function fmt(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function LeadDrawer({ lead: initial, onClose, onUpdate, onDelete }) {
  const [lead, setLead] = useState(initial);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  async function changeStatus(status) {
    if (status === lead.status) return;
    setUpdatingStatus(true);
    try {
      const { data } = await api.patch(`/leads/${lead._id}`, { status });
      setLead(data.lead);
      onUpdate(data.lead);
    } catch {
      setError('Failed to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function submitNote(e) {
    e.preventDefault();
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      const { data } = await api.post(`/leads/${lead._id}/notes`, { text: noteText.trim() });
      setLead(data.lead);
      onUpdate(data.lead);
      setNoteText('');
    } catch {
      setError('Failed to add note.');
    } finally {
      setAddingNote(false);
    }
  }

  async function handleDelete() {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    setDeleting(true);
    try {
      await api.delete(`/leads/${lead._id}`);
      onDelete(lead._id);
      onClose();
    } catch {
      setError('Failed to delete lead.');
      setDeleting(false);
    }
  }

  return (
    <div className="drawer-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer">
        <div className="drawer-head">
          <h3>{lead.name}</h3>
          <button className="close-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <p className="drawer-meta">{lead.email}{lead.phone ? ` · ${lead.phone}` : ''}</p>
        <p className="drawer-meta" style={{ marginTop: -12 }}>
          Received {fmt(lead.createdAt)} · via {lead.source}
        </p>

        {error && <p className="error-text" style={{ marginBottom: 12 }}>{error}</p>}

        {/* Status */}
        <div className="drawer-section">
          <div className="heading">Status</div>
          <div className="status-options">
            {STATUSES.map((s) => (
              <button
                key={s}
                className={`stamp stamp--${s}${lead.status === s ? ' selected' : ''}`}
                onClick={() => changeStatus(s)}
                disabled={updatingStatus}
                style={{ padding: '6px 12px', opacity: updatingStatus && lead.status !== s ? 0.5 : 1 }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Message */}
        {lead.message && (
          <div className="drawer-section">
            <div className="heading">Their message</div>
            <div className="message-box">{lead.message}</div>
          </div>
        )}

        {/* Notes */}
        <div className="drawer-section">
          <div className="heading">Follow-up notes ({lead.notes.length})</div>
          {lead.notes.length > 0 && (
            <div className="notes-list">
              {[...lead.notes].reverse().map((n) => (
                <div key={n._id} className="note-item">
                  <p className="note-text">{n.text}</p>
                  <span className="note-time">{fmt(n.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
          <form className="note-form" onSubmit={submitNote}>
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add a follow-up note…"
              rows={3}
            />
            <button className="btn btn-primary" type="submit" disabled={addingNote || !noteText.trim()}>
              {addingNote ? 'Saving…' : 'Add note'}
            </button>
          </form>
        </div>

        {/* Danger zone */}
        <div className="danger-zone">
          <button
            className={`btn btn-danger${confirmDelete ? ' btn-danger-confirm' : ''}`}
            onClick={handleDelete}
            disabled={deleting}
            style={{ width: '100%' }}
          >
            {deleting ? 'Deleting…' : confirmDelete ? '⚠ Confirm delete' : 'Delete lead'}
          </button>
          {confirmDelete && (
            <p style={{ fontSize: 12, color: 'var(--text-soft)', marginTop: 8 }}>
              Click again to permanently delete this lead.{' '}
              <button className="btn-ghost" style={{ padding: 0, fontSize: 12 }} onClick={() => setConfirmDelete(false)}>Cancel</button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
