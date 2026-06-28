const LABELS = { new: 'New', contacted: 'Contacted', converted: 'Converted' };

export default function StatusStamp({ status }) {
  return <span className={`stamp stamp--${status}`}>{LABELS[status] ?? status}</span>;
}
