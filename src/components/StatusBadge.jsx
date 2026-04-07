import { formatStatus } from '../utils/helpers';

function StatusBadge({ status }) {
  const label = formatStatus(status);
  const variants = {
    Pending: 'status-badge--pending',
    Forwarded: 'status-badge--forwarded',
    Approved: 'status-badge--approved',
    Rejected: 'status-badge--rejected',
    Waiting: 'status-badge--neutral',
    Questioned: 'status-badge--question'
  };

  return <span className={`status-badge ${variants[label] || 'status-badge--neutral'}`}>{label}</span>;
}

export default StatusBadge;
