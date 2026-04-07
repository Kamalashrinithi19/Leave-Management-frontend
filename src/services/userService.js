import api from './api';

export const getUsers = async (role) => {
  const { data } = await api.get('/users', { params: { role } });
  return data;
};

export const addUser = async (payload) => {
  const { data } = await api.post('/users/create', payload);
  return data;
};

export const deleteUser = async (userId) => {
  const { data } = await api.delete(`/users/${userId}`);
  return data;
};
