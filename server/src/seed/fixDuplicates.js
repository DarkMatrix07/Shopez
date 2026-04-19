import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import connectDatabase from '../config/database.js';

dotenv.config();

async function fixDuplicates() {
  await connectDatabase();

  const products = await Product.find().sort({ createdAt: 1 });
  const seen = new Map();
  const toDelete = [];
  for (const p of products) {
    if (seen.has(p.name)) toDelete.push(seen.get(p.name));
    seen.set(p.name, p._id);
  }
  if (toDelete.length) {
    await Product.deleteMany({ _id: { $in: toDelete } });
    console.log(`Removed ${toDelete.length} duplicate product(s)`);
  } else {
    console.log('No duplicate products found');
  }

  const cats = await Category.find().sort({ createdAt: 1 });
  const seenC = new Map();
  const toDeleteC = [];
  for (const c of cats) {
    if (seenC.has(c.categoryName)) toDeleteC.push(seenC.get(c.categoryName));
    seenC.set(c.categoryName, c._id);
  }
  if (toDeleteC.length) {
    await Category.deleteMany({ _id: { $in: toDeleteC } });
    console.log(`Removed ${toDeleteC.length} duplicate category/categories`);
  } else {
    console.log('No duplicate categories found');
  }
}

fixDuplicates()
  .catch(console.error)
  .finally(() => mongoose.connection.close());
