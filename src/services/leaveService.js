import api from './api';

export const applyLeave = async (payload) => {
  const { data } = await api.post('/leaves/apply', payload);
  return data;
};

export const getMyLeaves = async () => {
  const { data } = await api.get('/leaves/my');
  return data;
};

export const getPendingLeaves = async () => {
  const { data } = await api.get('/leaves/pending');
  return data;
};

export const updateLeaveStatus = async (payload) => {
  // Map frontend action names to backend format
  const actionMap = {
    approve: 'approved',
    reject: 'rejected',
    forward: 'forwarded',
    question: 'question'
  };
  
  const action = payload.action || payload.actionType;
  const backendAction = actionMap[action] || action;
  const { data } = await api.put('/leaves/action', { 
    leaveId: payload.leaveId, 
    action: backendAction, 
    remarks: payload.note || payload.remarks 
  });
  return data;
};
