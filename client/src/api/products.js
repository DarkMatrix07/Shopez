import http from './http.js';

export async function getProducts(params = {}) {
  const response = await http.get('/products', {
    params,
  });
  return response.data.products;
}

export async function getAdminProducts() {
  const response = await http.get('/products/admin');
  return response.data.products;
}

export async function getProduct(id) {
  const response = await http.get(`/products/${id}`);
  return response.data.product;
}

export async function createProduct(payload) {
  const response = await http.post('/products', payload);
  return response.data.product;
}

export async function updateProduct(id, payload) {
  const response = await http.put(`/products/${id}`, payload);
  return response.data.product;
}

export async function deleteProduct(id) {
  const response = await http.delete(`/products/${id}`);
  return response.data.product;
}
