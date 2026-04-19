import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import { formatCart } from '../utils/cartTotals.js';

async function getOrCreateCart(userId) {
  const cart = await Cart.findOne({ user: userId });

  if (cart) {
    return cart;
  }

  return Cart.create({
    user: userId,
    items: [],
  });
}

async function getPopulatedCart(userId) {
  const cart = await getOrCreateCart(userId);
  await cart.populate({
    path: 'items.product',
    populate: {
      path: 'categoryId',
      select: 'categoryName',
    },
  });
  return formatCart(cart);
}

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getPopulatedCart(req.user._id);
  res.json({ cart });
});

export const addCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const requestedQuantity = Number(quantity);

  if (!productId || requestedQuantity < 1) {
    res.status(400);
    throw new Error('Product and quantity are required');
  }

  const product = await Product.findOne({ _id: productId, isActive: true });

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const cart = await getOrCreateCart(req.user._id);
  const existingItem = cart.items.find((item) => item.product.toString() === productId);
  const nextQuantity = existingItem ? existingItem.quantity + requestedQuantity : requestedQuantity;

  if (nextQuantity > product.stock) {
    res.status(400);
    throw new Error(`Only ${product.stock} item(s) available`);
  }

  if (existingItem) {
    existingItem.quantity = nextQuantity;
  } else {
    cart.items.push({
      product: productId,
      quantity: requestedQuantity,
    });
  }

  await cart.save();

  res.status(201).json({ cart: await getPopulatedCart(req.user._id) });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const requestedQuantity = Number(quantity);

  if (requestedQuantity < 1) {
    res.status(400);
    throw new Error('Quantity must be at least 1');
  }

  const product = await Product.findOne({ _id: req.params.productId, isActive: true });

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (requestedQuantity > product.stock) {
    res.status(400);
    throw new Error(`Only ${product.stock} item(s) available`);
  }

  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find((cartItem) => cartItem.product.toString() === req.params.productId);

  if (!item) {
    res.status(404);
    throw new Error('Cart item not found');
  }

  item.quantity = requestedQuantity;
  await cart.save();

  res.json({ cart: await getPopulatedCart(req.user._id) });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((item) => item.product.toString() !== req.params.productId);
  await cart.save();

  res.json({ cart: await getPopulatedCart(req.user._id) });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();

  res.json({ cart: await getPopulatedCart(req.user._id) });
});
