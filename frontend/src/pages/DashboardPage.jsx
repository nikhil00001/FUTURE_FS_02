import { useEffect, useState, useCallback, useRef } from 'react';
import api from '../api/client';
import Rail from '../components/Rail';
import StatsStrip from '../components/StatsStrip';
import StatusStamp from '../components/StatusStamp';
import LeadDrawer from '../components/LeadDrawer';
import AddLeadModal from '../components/AddLeadModal';
import '../styles/dashboard.css';

function fmt(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function DashboardPage() {
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [counts, setCounts] = useState({ '': 0, new: 0, contacted: 0, converted: 0 });
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [selectedLead, setSelectedLead] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const searchTimer = useRef(null);

  const fetchLeads = useCallback(async (params) => {
    setLoading(true);
    try {
      const { data } = await api.get('/leads', { params });
      setLeads(data.leads);
      setPagination(data.pagination);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/leads/stats');
      setCounts({
        '': data.total,
        new: data.counts.new,
        contacted: data.counts.contacted,
        converted: data.counts.converted,
      });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    const params = { page, sort };
    if (filter) params.status = filter;
    if (search) params.search = search;
    fetchLeads(params);
  }, [filter, sort, page, fetchLeads]); // search is debounced separately below

  function handleSearchChange(e) {
    const val = e.target.value;
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setPage(1);
      const params = { page: 1, sort };
      if (filter) params.status = filter;
      if (val) params.search = val;
      fetchLeads(params);
    }, 350);
  }

  function handleFilter(val) {
    setFilter(val);
    setPage(1);
  }

  function handleLeadUpdated(updated) {
    setLeads((prev) => prev.map((l) => (l._id === updated._id ? updated : l)));
    if (selectedLead?._id === updated._id) setSelectedLead(updated);
    fetchStats();
  }

  function handleLeadDeleted(id) {
    setLeads((prev) => prev.filter((l) => l._id !== id));
    fetchStats();
    setSelectedLead(null);
  }

  function handleLeadCreated(lead) {
    setLeads((prev) => [lead, ...prev]);
    fetchStats();
  }

  const filterLabel = filter
    ? filter.charAt(0).toUpperCase() + filter.slice(1)
    : 'All leads';

  return (
    <div className="dash">
      <Rail
        activeFilter={filter}
        onFilter={handleFilter}
        counts={counts}
        onNewLead={() => setShowAdd(true)}
      />

      <main className="dash-main">
        <div className="dash-header">
          <div>
            <h2>{filterLabel}</h2>
            <p className="subtitle">
              {pagination.total} lead{pagination.total !== 1 ? 's' : ''} total
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="search-box">
              <input
                value={search}
                onChange={handleSearchChange}
                placeholder="Search by name or email…"
              />
            </div>
            <select
              className="btn"
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              style={{ padding: '10px 14px' }}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A–Z</option>
            </select>
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              + Add lead
            </button>
          </div>
        </div>

        <StatsStrip />

        <div className="ledger">
          <table>
            <thead>
              <tr>
                <th>Contact</th>
                <th>Source</th>
                <th>Status</th>
                <th>Notes</th>
                <th>Received</th>
              </tr>
            </thead>
            <tbody>
              {!loading && leads.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state">
                      <h3>No leads found</h3>
                      <p>{search ? 'Try a different search term.' : 'Add your first lead to get started.'}</p>
                    </div>
                  </td>
                </tr>
              )}
              {loading && leads.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state" style={{ padding: 40 }}>
                      <p style={{ color: 'var(--text-soft)' }}>Loading…</p>
                    </div>
                  </td>
                </tr>
              )}
              {leads.map((lead) => (
                <tr key={lead._id} onClick={() => setSelectedLead(lead)}>
                  <td className="name">
                    {lead.name}
                    <div className="email">{lead.email}</div>
                  </td>
                  <td className="source">{lead.source}</td>
                  <td><StatusStamp status={lead.status} /></td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-soft)' }}>
                    {lead.notes.length > 0 ? `${lead.notes.length} note${lead.notes.length > 1 ? 's' : ''}` : '—'}
                  </td>
                  <td className="updated">{fmt(lead.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {pagination.pages > 1 && (
            <div className="pagination">
              <span>
                Page {pagination.page} of {pagination.pages}
              </span>
              <div className="controls">
                <button
                  className="btn"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  ← Prev
                </button>
                <button
                  className="btn"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {selectedLead && (
        <LeadDrawer
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onUpdate={handleLeadUpdated}
          onDelete={handleLeadDeleted}
        />
      )}

      {showAdd && (
        <AddLeadModal
          onClose={() => setShowAdd(false)}
          onCreated={handleLeadCreated}
        />
      )}
    </div>
  );
}
