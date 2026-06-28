import { useEffect, useState } from 'react';
import api from '../api/client';

export default function StatsStrip() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/leads/stats').then((r) => setStats(r.data)).catch(() => {});
  }, []);

  if (!stats) return <div className="stats-strip">{[...Array(4)].map((_, i) => <div key={i} className="stat-card" style={{ minHeight: 80, opacity: 0.4 }} />)}</div>;

  return (
    <div className="stats-strip">
      <div className="stat-card">
        <div className="label">Total Leads</div>
        <div className="value">{stats.total}</div>
      </div>
      <div className="stat-card">
        <div className="label">New</div>
        <div className="value accent-amber">{stats.counts.new}</div>
      </div>
      <div className="stat-card">
        <div className="label">Contacted</div>
        <div className="value accent-clay">{stats.counts.contacted}</div>
      </div>
      <div className="stat-card">
        <div className="label">Conversion Rate</div>
        <div className="value accent-moss">{stats.conversionRate}%</div>
      </div>
    </div>
  );
}
