export const ROLES = {
  PRINCIPAL: 'principal',
  HOD: 'hod',
  PROFESSOR: 'professor',
  STUDENT: 'student'
};

export const ROLE_LABELS = {
  [ROLES.PRINCIPAL]: 'Principal',
  [ROLES.HOD]: 'HOD',
  [ROLES.PROFESSOR]: 'Professor',
  [ROLES.STUDENT]: 'Student'
};

export const ROLE_OPTIONS = Object.values(ROLES).map((role) => ({
  value: role,
  label: ROLE_LABELS[role]
}));

export const DASHBOARD_PATHS = {
  [ROLES.PRINCIPAL]: '/dashboard/principal',
  [ROLES.HOD]: '/dashboard/hod',
  [ROLES.PROFESSOR]: '/dashboard/professor',
  [ROLES.STUDENT]: '/dashboard/student'
};

export const STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-700 border border-amber-200',
  Forwarded: 'bg-sky-100 text-sky-700 border border-sky-200',
  Approved: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
  Rejected: 'bg-rose-100 text-rose-700 border border-rose-200',
  'Question Raised': 'bg-violet-100 text-violet-700 border border-violet-200'
};

export const ROLE_THEME = {
  [ROLES.PRINCIPAL]: {
    ribbon: 'from-rose-500 via-orange-400 to-amber-300',
    panel: 'from-slate-900 via-slate-800 to-rose-700'
  },
  [ROLES.HOD]: {
    ribbon: 'from-blue-500 via-cyan-400 to-teal-300',
    panel: 'from-slate-900 via-sky-900 to-cyan-700'
  },
  [ROLES.PROFESSOR]: {
    ribbon: 'from-emerald-500 via-lime-400 to-yellow-300',
    panel: 'from-slate-900 via-emerald-900 to-teal-700'
  },
  [ROLES.STUDENT]: {
    ribbon: 'from-fuchsia-500 via-pink-400 to-rose-300',
    panel: 'from-slate-900 via-purple-900 to-fuchsia-700'
  }
};
