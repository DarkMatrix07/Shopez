import http from './http.js';

export async function loginUser(credentials) {
  const response = await http.post('/auth/login', credentials);
  return response.data;
}

export async function registerUser(payload) {
  const response = await http.post('/auth/register', payload);
  return response.data;
}

export async function fetchCurrentUser() {
  const response = await http.get('/auth/me');
  return response.data;
}
