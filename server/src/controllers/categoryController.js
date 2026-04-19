import Category from '../models/Category.js';
import asyncHandler from '../utils/asyncHandler.js';

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ categoryName: 1 });
  res.json({ categories });
});

export const listAdminCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ createdAt: -1 });
  res.json({ categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { categoryName, description } = req.body;

  const category = await Category.create({
    categoryName,
    description,
  });

  res.status(201).json({ category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { categoryName, description, isActive } = req.body;

  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  if (categoryName !== undefined) category.categoryName = categoryName;
  if (description !== undefined) category.description = description;
  if (isActive !== undefined) category.isActive = isActive;

  await category.save();

  res.json({ category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  category.isActive = false;
  await category.save();

  res.json({ category });
});
