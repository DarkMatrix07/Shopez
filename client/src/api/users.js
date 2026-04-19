import http from './http.js';

export async function getUsers() {
  const { data } = await http.get('/admin/users');
  return data.users;
}

export async function createUser(payload) {
  const { data } = await http.post('/admin/users', payload);
  return data.user;
}

export async function updateUser(id, payload) {
  const { data } = await http.put(`/admin/users/${id}`, payload);
  return data.user;
}

export async function deleteUser(id) {
  const { data } = await http.delete(`/admin/users/${id}`);
  return data;
}
