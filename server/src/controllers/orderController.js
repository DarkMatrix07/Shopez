import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';

const allowedStatuses = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

function validateShippingAddress(shippingAddress = {}) {
  const requiredFields = ['fullName', 'phone', 'addressLine', 'city', 'state', 'postalCode', 'country'];
  const missing = requiredFields.filter((field) => !shippingAddress[field]);

  if (missing.length) {
    return `Shipping address is missing: ${missing.join(', ')}`;
  }

  return null;
}

export const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentStatus = 'COD' } = req.body;

  const addressError = validateShippingAddress(shippingAddress);

  if (addressError) {
    res.status(400);
    throw new Error(addressError);
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    res.status(400);
    throw new Error('Cart is empty');
  }

  const orderProducts = [];
  let totalPrice = 0;

  for (const item of cart.items) {
    const product = item.product;

    if (!product || !product.isActive) {
      res.status(400);
      throw new Error('One or more products are no longer available');
    }

    if (item.quantity > product.stock) {
      res.status(400);
      throw new Error(`${product.name} has only ${product.stock} item(s) available`);
    }

    orderProducts.push({
      product: product._id,
      name: product.name,
      imageUrl: product.imageUrl,
      quantity: item.quantity,
      priceAtPurchase: product.price,
    });

    totalPrice += product.price * item.quantity;
  }

  const order = await Order.create({
    user: req.user._id,
    products: orderProducts,
    totalPrice,
    shippingAddress,
    paymentStatus,
  });

  for (const item of cart.items) {
    await Product.updateOne(
      { _id: item.product._id },
      {
        $inc: {
          stock: -item.quantity,
        },
      },
    );
  }

  cart.items = [];
  await cart.save();

  res.status(201).json({ order });
});

export const listMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

export const listAllOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find()
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  res.json({ orders });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const ownsOrder = order.user._id.toString() === req.user._id.toString();

  if (!ownsOrder && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Access denied');
  }

  res.json({ order });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (orderStatus) {
    if (!allowedStatuses.includes(orderStatus)) {
      res.status(400);
      throw new Error('Invalid order status');
    }

    order.orderStatus = orderStatus;
  }

  if (paymentStatus) {
    order.paymentStatus = paymentStatus;
  }

  await order.save();

  res.json({ order });
});
