import http from './http.js';

export async function getCart() {
  const response = await http.get('/cart');
  return response.data.cart;
}

export async function addCartItem(productId, quantity = 1) {
  const response = await http.post('/cart/items', {
    productId,
    quantity,
  });
  return response.data.cart;
}

export async function updateCartItem(productId, quantity) {
  const response = await http.patch(`/cart/items/${productId}`, {
    quantity,
  });
  return response.data.cart;
}

export async function removeCartItem(productId) {
  const response = await http.delete(`/cart/items/${productId}`);
  return response.data.cart;
}

export async function clearCart() {
  const response = await http.delete('/cart');
  return response.data.cart;
}
