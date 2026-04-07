import api from './api';

export const applyLeave = async (payload) => {
  const { data } = await api.post('/leave/apply', payload);
  return data;
};

export const getMyLeaves = async () => {
  const { data } = await api.get('/leave/my');
  return data;
};

export const getPendingLeaves = async () => {
  const { data } = await api.get('/leave/pending');
  return data;
};

export const updateLeaveStatus = async (payload) => {
  const { data } = await api.put('/leave/action', payload);
  return data;
};
