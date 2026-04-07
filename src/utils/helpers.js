import { DASHBOARD_PATHS, ROLE_LABELS, ROLES } from './constants';

export const getDashboardPath = (role) => DASHBOARD_PATHS[role] || '/dashboard';
export const formatRole = (role) => ROLE_LABELS[role] || role;
export const getTodayDate = () => new Date().toISOString().split('T')[0];
export const createId = (prefix) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

export const formatDate = (value) => {
  if (!value) return '-';

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(new Date(value));
};

export const calculateLeaveDays = (startDate, endDate) => {
  if (!startDate || !endDate) return 0;

  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;

  return Number.isNaN(diff) || diff < 1 ? 0 : diff;
};

export const isFutureOrToday = (value) => {
  if (!value) return false;
  const selected = new Date(value);
  const today = new Date(getTodayDate());
  return selected >= today;
};

export const formatStatus = (status) => {
  const map = {
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    forwarded: 'Forwarded',
    questioned: 'Questioned',
    waiting: 'Waiting'
  };

  return map[status] || status;
};

export const getManagedRole = (role) => {
  const map = {
    [ROLES.PRINCIPAL]: ROLES.HOD,
    [ROLES.HOD]: ROLES.PROFESSOR,
    [ROLES.PROFESSOR]: ROLES.STUDENT
  };
  return map[role] || null;
};

export const getParentRole = (role) => {
  const map = {
    [ROLES.STUDENT]: ROLES.PROFESSOR,
    [ROLES.PROFESSOR]: ROLES.HOD,
    [ROLES.HOD]: ROLES.PRINCIPAL,
    [ROLES.PRINCIPAL]: null
  };
  return map[role] || null;
};

export const getViewTabs = (role) => {
  if (role === ROLES.STUDENT) {
    return [
      { id: 'overview', label: 'Overview' },
      { id: 'apply', label: 'Apply Leave' },
      { id: 'history', label: 'Leave Status' }
    ];
  }

  if (role === ROLES.PRINCIPAL) {
    return [
      { id: 'overview', label: 'Overview' },
      { id: 'team', label: 'User Management' },
      { id: 'requests', label: 'Approval Desk' }
    ];
  }

  return [
    { id: 'overview', label: 'Overview' },
    { id: 'apply', label: 'Apply Leave' },
    { id: 'history', label: 'Leave Status' },
    { id: 'team', label: 'User Management' },
    { id: 'requests', label: 'Approval Desk' }
  ];
};

export const getInitialTab = (role, requestedTab) => {
  const validTabs = getViewTabs(role).map((tab) => tab.id);
  return validTabs.includes(requestedTab) ? requestedTab : 'overview';
};
