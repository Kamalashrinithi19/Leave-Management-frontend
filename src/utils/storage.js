import { ROLES } from './constants';

const STORAGE_KEY = 'lms_system_state';

const baseUsers = [
  {
    id: 'principal-1',
    name: 'Dr. Meera Krishnan',
    email: 'principal@campus.edu',
    password: 'password123',
    role: ROLES.PRINCIPAL,
    department: 'Administration',
    parentId: null
  },
  {
    id: 'hod-1',
    name: 'Dr. Arjun Raman',
    email: 'hod@campus.edu',
    password: 'password123',
    role: ROLES.HOD,
    department: 'Computer Science',
    parentId: 'principal-1'
  },
  {
    id: 'professor-1',
    name: 'Prof. Kavya Iyer',
    email: 'professor@campus.edu',
    password: 'password123',
    role: ROLES.PROFESSOR,
    department: 'Computer Science',
    parentId: 'hod-1'
  },
  {
    id: 'student-1',
    name: 'Aarav Nair',
    email: 'student@campus.edu',
    password: 'password123',
    role: ROLES.STUDENT,
    department: 'Computer Science',
    section: 'CSE-A',
    year: '3rd Year',
    parentId: 'professor-1'
  },
  {
    id: 'student-2',
    name: 'Nila Joseph',
    email: 'nila@campus.edu',
    password: 'password123',
    role: ROLES.STUDENT,
    department: 'Computer Science',
    section: 'CSE-A',
    year: '2nd Year',
    parentId: 'professor-1'
  }
];

const baseLeaves = [
  {
    id: 'leave-1',
    requesterId: 'student-1',
    requesterName: 'Aarav Nair',
    requesterRole: ROLES.STUDENT,
    requesterDepartment: 'Computer Science',
    startDate: '2026-04-15',
    endDate: '2026-04-16',
    numberOfDays: 2,
    reason: 'Medical appointment with supporting documents to be submitted after return.',
    appliedOn: '2026-04-05',
    currentApproverId: 'professor-1',
    currentApproverRole: ROLES.PROFESSOR,
    currentApproverName: 'Prof. Kavya Iyer',
    overallStatus: 'Pending',
    history: []
  },
  {
    id: 'leave-2',
    requesterId: 'professor-1',
    requesterName: 'Prof. Kavya Iyer',
    requesterRole: ROLES.PROFESSOR,
    requesterDepartment: 'Computer Science',
    startDate: '2026-04-18',
    endDate: '2026-04-20',
    numberOfDays: 3,
    reason: 'Attending an academic conference on curriculum innovation.',
    appliedOn: '2026-04-04',
    currentApproverId: 'hod-1',
    currentApproverRole: ROLES.HOD,
    currentApproverName: 'Dr. Arjun Raman',
    overallStatus: 'Pending',
    history: []
  },
  {
    id: 'leave-3',
    requesterId: 'hod-1',
    requesterName: 'Dr. Arjun Raman',
    requesterRole: ROLES.HOD,
    requesterDepartment: 'Computer Science',
    startDate: '2026-04-20',
    endDate: '2026-04-20',
    numberOfDays: 1,
    reason: 'Visiting another campus for accreditation review.',
    appliedOn: '2026-04-03',
    currentApproverId: 'principal-1',
    currentApproverRole: ROLES.PRINCIPAL,
    currentApproverName: 'Dr. Meera Krishnan',
    overallStatus: 'Pending',
    history: []
  }
];

export const createInitialSystemState = () => ({
  users: baseUsers,
  leaves: baseLeaves
});

export const readSystemState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createInitialSystemState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw);
  } catch (error) {
    return createInitialSystemState();
  }
};

export const writeSystemState = (state) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const groupUsersByRole = (users) =>
  users.reduce(
    (acc, user) => {
      acc[user.role] = [...(acc[user.role] || []), user];
      return acc;
    },
    {
      [ROLES.PRINCIPAL]: [],
      [ROLES.HOD]: [],
      [ROLES.PROFESSOR]: [],
      [ROLES.STUDENT]: []
    }
  );

export const findUserByCredentials = ({ email, password, role }) => {
  const { users } = readSystemState();
  return users.find((user) => {
    const matchesEmail = user.email.toLowerCase() === email.toLowerCase();
    const matchesPassword = user.password === password;
    const matchesRole = role ? user.role === role : true;
    return matchesEmail && matchesPassword && matchesRole;
  });
};

export const findUserByEmail = (email) => {
  const { users } = readSystemState();
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
};

export const findUserById = (id) => {
  const { users } = readSystemState();
  return users.find((user) => user.id === id) || null;
};
