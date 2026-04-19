export function formatCart(cart) {
  const items = cart.items.map((item) => {
    const product = item.product;
    const price = product?.price || 0;
    const subtotal = price * item.quantity;

    return {
      product,
      quantity: item.quantity,
      subtotal,
    };
  });

  return {
    id: cart._id,
    user: cart.user,
    items,
    totalAmount: items.reduce((sum, item) => sum + item.subtotal, 0),
    totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
    updatedAt: cart.updatedAt,
  };
}
