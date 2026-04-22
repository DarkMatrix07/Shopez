import http from './http.js';

export async function createOrder(payload) {
  const response = await http.post('/orders', payload);
  return response.data.order;
}

export async function getMyOrders() {
  const response = await http.get('/orders/my');
  return response.data.orders;
}

export async function getAllOrders() {
  const response = await http.get('/orders/admin/all');
  return response.data.orders;
}

export async function getOrder(id) {
  const response = await http.get(`/orders/${id}`);
  return response.data.order;
}

export async function cancelOrder(id) {
  const response = await http.patch(`/orders/${id}/cancel`);
  return response.data.order;
}

export async function updateOrderStatus(id, payload) {
  const response = await http.patch(`/orders/${id}/status`, payload);
  return response.data.order;
}
