import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';

const allowedStatuses = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const allowedPaymentStatuses = ['Pending', 'Paid', 'Failed', 'Refunded', 'COD'];
const CANCELLATION_WINDOW_MS = 6 * 60 * 60 * 1000;

function addDays(date, days) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

function getCancellationDeadline(order) {
  return new Date(new Date(order.createdAt).getTime() + CANCELLATION_WINDOW_MS);
}

function canCustomerCancel(order, now = new Date()) {
  const blockedStatuses = ['Shipped', 'Delivered', 'Cancelled'];
  return !blockedStatuses.includes(order.orderStatus) && now <= getCancellationDeadline(order);
}

function toOrderResponse(order) {
  const payload = order.toObject ? order.toObject() : order;
  const cancellationDeadline = getCancellationDeadline(payload);

  return {
    ...payload,
    canCancel: canCustomerCancel(payload),
    cancellationDeadline,
  };
}

function validateEstimatedDeliveryDays(value) {
  if (value === '' || value === null) {
    return null;
  }

  const days = Number(value);

  if (!Number.isInteger(days) || days < 1 || days > 60) {
    throw new Error('Estimated delivery days must be a whole number between 1 and 60');
  }

  return days;
}

async function restoreOrderStock(order) {
  if (order.stockRestoredAt) return;

  for (const item of order.products) {
    await Product.updateOne(
      { _id: item.product },
      {
        $inc: {
          stock: item.quantity,
        },
      },
    );
  }

  order.stockRestoredAt = new Date();
}

async function markOrderCancelled(order, cancelledBy) {
  order.orderStatus = 'Cancelled';
  order.cancelledAt = order.cancelledAt || new Date();
  order.cancelledBy = order.cancelledBy || cancelledBy;

  await restoreOrderStock(order);
  await order.save();
}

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
  let estimatedDeliveryDays = 1;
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

    estimatedDeliveryDays = Math.max(estimatedDeliveryDays, product.estimatedDeliveryDays || 5);
    totalPrice += product.price * item.quantity;
  }

  const estimatedDeliveryUpdatedAt = new Date();

  const order = await Order.create({
    user: req.user._id,
    products: orderProducts,
    totalPrice,
    shippingAddress,
    estimatedDeliveryDays,
    estimatedDeliveryDate: addDays(estimatedDeliveryUpdatedAt, estimatedDeliveryDays),
    estimatedDeliveryUpdatedAt,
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

  res.status(201).json({ order: toOrderResponse(order) });
});

export const listMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders: orders.map(toOrderResponse) });
});

export const listAllOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find()
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  res.json({ orders: orders.map(toOrderResponse) });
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

  res.json({ order: toOrderResponse(order) });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { estimatedDeliveryDays, orderStatus, paymentStatus } = req.body;
  const hasEstimatedDeliveryDays = Object.prototype.hasOwnProperty.call(
    req.body,
    'estimatedDeliveryDays',
  );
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

    if (order.orderStatus === 'Cancelled' && orderStatus !== 'Cancelled') {
      res.status(400);
      throw new Error('Cancelled orders cannot be reopened');
    }
  }

  if (paymentStatus && !allowedPaymentStatuses.includes(paymentStatus)) {
    res.status(400);
    throw new Error('Invalid payment status');
  }

  let nextEstimatedDeliveryDays;

  if (hasEstimatedDeliveryDays) {
    try {
      nextEstimatedDeliveryDays = validateEstimatedDeliveryDays(estimatedDeliveryDays);
    } catch (error) {
      res.status(400);
      throw error;
    }
  }

  if (orderStatus === 'Cancelled' && order.orderStatus !== 'Cancelled') {
    await markOrderCancelled(order, 'admin');
  } else if (orderStatus) {
    order.orderStatus = orderStatus;
  }

  if (paymentStatus) {
    order.paymentStatus = paymentStatus;
  }

  if (hasEstimatedDeliveryDays) {
    if (nextEstimatedDeliveryDays === null) {
      order.estimatedDeliveryDays = null;
      order.estimatedDeliveryDate = null;
      order.estimatedDeliveryUpdatedAt = null;
    } else {
      const now = new Date();
      order.estimatedDeliveryDays = nextEstimatedDeliveryDays;
      order.estimatedDeliveryDate = addDays(now, nextEstimatedDeliveryDays);
      order.estimatedDeliveryUpdatedAt = now;
    }
  }

  await order.save();

  res.json({ order: toOrderResponse(order) });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Access denied');
  }

  if (order.orderStatus === 'Cancelled') {
    res.status(400);
    throw new Error('Order is already cancelled');
  }

  if (!canCustomerCancel(order)) {
    res.status(400);
    throw new Error('Orders can only be cancelled within 6 hours of placing them and before shipping');
  }

  await markOrderCancelled(order, 'customer');

  res.json({ order: toOrderResponse(order) });
});
