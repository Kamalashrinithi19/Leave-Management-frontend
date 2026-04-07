import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { addUser as addUserRequest, deleteUser as deleteUserRequest, getUsers as getUsersRequest } from '../services/userService';
import { applyLeave as applyLeaveRequest, getMyLeaves as getMyLeavesRequest, getPendingLeaves as getPendingLeavesRequest, updateLeaveStatus as updateLeaveStatusRequest } from '../services/leaveService';
import { ROLES } from '../utils/constants';
import { calculateLeaveDays, createId, formatStatus, getManagedRole, getParentRole } from '../utils/helpers';
import { createInitialSystemState, groupUsersByRole, readSystemState, writeSystemState } from '../utils/storage';

const AppDataContext = createContext(null);

const normalizeState = (state) => ({
  users: state.users || createInitialSystemState().users,
  leaves: state.leaves || createInitialSystemState().leaves
});

const upsertMany = (current, incoming) => {
  const map = new Map(current.map((item) => [String(item.id), item]));
  incoming.forEach((item) => {
    map.set(String(item.id), { ...(map.get(String(item.id)) || {}), ...item });
  });
  return [...map.values()];
};

const normalizeHistory = (entry) => ({
  id: entry.id,
  type: formatStatus(entry.action),
  by: entry.actionByName,
  role: entry.actionByRole,
  message: entry.remarks || `${entry.actionByName} marked this request as ${formatStatus(entry.action).toLowerCase()}.`,
  date: entry.actionTimestamp
});

const normalizeLeave = (leave) => ({
  id: leave.id,
  requesterId: leave.userId,
  requesterName: leave.applicantName,
  requesterRole: leave.applicantRole,
  requesterDepartment: leave.department,
  startDate: leave.startDate,
  endDate: leave.endDate,
  numberOfDays: leave.numberOfDays,
  reason: leave.reason,
  appliedOn: leave.createdAt,
  currentApproverId: leave.currentApproverId,
  currentApproverRole: leave.currentApproverRole,
  currentApproverName: leave.currentApproverName,
  overallStatus: formatStatus(leave.status),
  history: Array.isArray(leave.history) ? leave.history.map(normalizeHistory) : []
});

const buildLocalLeave = (requester, payload, users) => {
  const nextApprover = users.find((item) => item.id === requester.parentId) || null;

  return {
    id: createId('leave'),
    requesterId: requester.id,
    requesterName: requester.name,
    requesterRole: requester.role,
    requesterDepartment: requester.department,
    startDate: payload.startDate,
    endDate: payload.endDate,
    numberOfDays: calculateLeaveDays(payload.startDate, payload.endDate),
    reason: payload.reason,
    appliedOn: new Date().toISOString(),
    currentApproverId: nextApprover?.id || null,
    currentApproverRole: nextApprover?.role || null,
    currentApproverName: nextApprover?.name || null,
    overallStatus: 'Pending',
    history: []
  };
};

export function AppDataProvider({ children }) {
  const [systemState, setSystemState] = useState(() => normalizeState(readSystemState()));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    writeSystemState(systemState);
  }, [systemState]);

  const usersByRole = useMemo(() => groupUsersByRole(systemState.users), [systemState.users]);

  const withLoading = async (task) => {
    setLoading(true);
    try {
      return await task();
    } finally {
      setLoading(false);
    }
  };

  const syncLeavesForUser = async (user) =>
    withLoading(async () => {
      try {
        const requests = [getMyLeavesRequest()];
        if (user.role !== ROLES.STUDENT) {
          requests.push(getPendingLeavesRequest());
        }

        const [myResponse, pendingResponse] = await Promise.all(requests);
        const ownLeaves = (myResponse?.leaves || []).map(normalizeLeave);
        const inboxLeaves = (pendingResponse?.leaves || []).map(normalizeLeave);
        const merged = upsertMany(systemState.leaves, [...ownLeaves, ...inboxLeaves]);
        setSystemState((prev) => ({ ...prev, leaves: merged }));
        return merged;
      } catch (error) {
        return systemState.leaves;
      }
    });

  const syncManagedUsersForUser = async (user) =>
    withLoading(async () => {
      if (user.role === ROLES.STUDENT) {
        return systemState.users;
      }

      try {
        const targetRole = getManagedRole(user.role);
        const response = await getUsersRequest(targetRole);
        const items = (response?.users || []).map((item) => ({
          id: item.id,
          name: item.name,
          email: item.email,
          role: item.role,
          department: item.department,
          parentId: item.createdBy,
          section: item.section || '',
          year: item.year || '',
        }));

        setSystemState((prev) => ({
          ...prev,
          users: upsertMany(prev.users, items),
        }));

        return items;
      } catch (error) {
        return getTeamForUser(user);
      }
    });

  const addUser = async (role, payload, creator) =>
    withLoading(async () => {
      const departmentName = creator?.role === ROLES.HOD || creator?.role === ROLES.PROFESSOR ? creator.department : payload.department;

      try {
        const response = await addUserRequest({
          name: payload.name,
          password: payload.password,
          role,
          departmentName
        });

        const created = response.user;
        const localUser = {
          id: created.id,
          name: created.name,
          email: created.email,
          role: created.role,
          department: created.department,
          parentId: creator?.id || null,
          section: payload.section || '',
          year: payload.year || '',
          password: payload.password
        };

        setSystemState((prev) => ({
          ...prev,
          users: upsertMany(prev.users, [localUser])
        }));

        return localUser;
      } catch (error) {
        const localUser = {
          id: createId(role),
          role,
          name: payload.name,
          email: payload.email || `${payload.name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '')}.${departmentName.toLowerCase().split(' ').map((part) => part[0]).join('') || 'dept'}@college.com`,
          password: payload.password,
          department: departmentName,
          section: payload.section || '',
          year: payload.year || '',
          parentId: creator?.id || null
        };

        setSystemState((prev) => ({ ...prev, users: [...prev.users, localUser] }));
        return localUser;
      }
    });

  const removeUser = async (_role, userId) =>
    withLoading(async () => {
      try {
        await deleteUserRequest(userId);
      } catch (error) {
        // Local-only fallback for now.
      }

      setSystemState((prev) => ({
        ...prev,
        users: prev.users.filter((item) => String(item.id) !== String(userId)),
        leaves: prev.leaves.filter((leave) => String(leave.requesterId) !== String(userId))
      }));
    });

  const submitLeave = async (requester, payload) =>
    withLoading(async () => {
      try {
        const response = await applyLeaveRequest(payload);
        const normalized = normalizeLeave(response.leave);
        setSystemState((prev) => ({ ...prev, leaves: upsertMany(prev.leaves, [normalized]) }));
        return normalized;
      } catch (error) {
        const localLeave = buildLocalLeave(requester, payload, systemState.users);
        setSystemState((prev) => ({ ...prev, leaves: [localLeave, ...prev.leaves] }));
        return localLeave;
      }
    });

  const updateLeaveWorkflow = async ({ leaveId, actor, action, note }) =>
    withLoading(async () => {
      const apiActionMap = {
        approve: 'approved',
        reject: 'rejected',
        forward: 'forwarded'
      };

      try {
        const response = await updateLeaveStatusRequest({
          leaveId,
          action: apiActionMap[action],
          remarks: note
        });

        const normalized = normalizeLeave(response.leave);
        setSystemState((prev) => ({ ...prev, leaves: upsertMany(prev.leaves, [normalized]) }));
        return normalized;
      } catch (error) {
        const actorRecord = systemState.users.find((user) => String(user.id) === String(actor.id));
        const nextApprover = actorRecord?.parentId ? systemState.users.find((user) => String(user.id) === String(actorRecord.parentId)) : null;

        setSystemState((prev) => ({
          ...prev,
          leaves: prev.leaves.map((leave) => {
            if (String(leave.id) !== String(leaveId)) return leave;

            const historyEntry = {
              id: createId('history'),
              type: action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : 'Forwarded',
              by: actor.name,
              role: actor.role,
              message: note || `${actor.name} ${action}d this request.`,
              date: new Date().toISOString()
            };

            if (action === 'forward' && nextApprover) {
              return {
                ...leave,
                overallStatus: 'Forwarded',
                currentApproverId: nextApprover.id,
                currentApproverRole: nextApprover.role,
                currentApproverName: nextApprover.name,
              history: [...(Array.isArray(leave.history) ? leave.history : []), historyEntry]
            };
            }

            return {
              ...leave,
              overallStatus: action === 'approve' ? 'Approved' : 'Rejected',
              currentApproverId: null,
              currentApproverRole: null,
              currentApproverName: null,
              history: [...(Array.isArray(leave.history) ? leave.history : []), historyEntry]
            };
          })
        }));

        return null;
      }
    });

  const getUserById = (id) => systemState.users.find((user) => String(user.id) === String(id)) || null;
  const getOwnLeaves = (user) => systemState.leaves.filter((leave) => String(leave.requesterId) === String(user.id));
  const getInboxForUser = (user) => systemState.leaves.filter((leave) => String(leave.currentApproverId) === String(user.id));
  const getTeamForUser = (user) => {
    const targetRole = getManagedRole(user.role);
    if (!targetRole) return [];
    return systemState.users.filter((item) => item.role === targetRole && String(item.parentId) === String(user.id));
  };
  const getForwardTargetLabel = (_leave, actor) => {
    const actorRecord = getUserById(actor.id) || actor;
    if (!actorRecord?.parentId) return null;
    const target = getUserById(actorRecord.parentId);
    return target ? `${target.name} (${getParentRole(actor.role)})` : null;
  };

  const value = {
    usersByRole,
    leaveRequests: systemState.leaves,
    loading,
    syncManagedUsersForUser,
    syncLeavesForUser,
    addUser,
    removeUser,
    submitLeave,
    updateLeaveWorkflow,
    getUserById,
    getInboxForUser,
    getOwnLeaves,
    getTeamForUser,
    getForwardTargetLabel,
    systemUsers: systemState.users
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export const useAppData = () => useContext(AppDataContext);
