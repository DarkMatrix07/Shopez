import Category from '../models/Category.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';

function buildProductQuery(query) {
  const filter = { isActive: true };

  if (query.category) {
    filter.categoryId = query.category;
  }

  if (query.search) {
    const expression = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ name: expression }, { description: expression }];
  }

  return filter;
}

async function ensureActiveCategory(categoryId) {
  const category = await Category.findOne({ _id: categoryId, isActive: true });

  if (!category) {
    return false;
  }

  return true;
}

export const listProducts = asyncHandler(async (req, res) => {
  const products = await Product.find(buildProductQuery(req.query))
    .populate('categoryId', 'categoryName')
    .sort({ createdAt: -1 });

  res.json({ products });
});

export const listAdminProducts = asyncHandler(async (_req, res) => {
  const products = await Product.find().populate('categoryId', 'categoryName').sort({ createdAt: -1 });
  res.json({ products });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isActive: true }).populate(
    'categoryId',
    'categoryName',
  );

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.json({ product });
});

export const createProduct = asyncHandler(async (req, res) => {
  if (!(await ensureActiveCategory(req.body.categoryId))) {
    res.status(400);
    throw new Error('Active category is required');
  }

  const product = await Product.create(req.body);
  const populatedProduct = await product.populate('categoryId', 'categoryName');

  res.status(201).json({ product: populatedProduct });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (req.body.categoryId) {
    if (!(await ensureActiveCategory(req.body.categoryId))) {
      res.status(400);
      throw new Error('Active category is required');
    }
  }

  const fields = [
    'name',
    'categoryId',
    'price',
    'stock',
    'estimatedDeliveryDays',
    'description',
    'imageUrl',
    'isActive',
  ];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  });

  await product.save();
  await product.populate('categoryId', 'categoryName');

  res.json({ product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  product.isActive = false;
  await product.save();

  res.json({ product });
});
