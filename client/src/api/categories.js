import http from './http.js';

export async function getCategories() {
  const response = await http.get('/categories');
  return response.data.categories;
}

export async function getAdminCategories() {
  const response = await http.get('/categories/admin');
  return response.data.categories;
}

export async function createCategory(payload) {
  const response = await http.post('/categories', payload);
  return response.data.category;
}

export async function updateCategory(id, payload) {
  const response = await http.put(`/categories/${id}`, payload);
  return response.data.category;
}

export async function deleteCategory(id) {
  const response = await http.delete(`/categories/${id}`);
  return response.data.category;
}
