import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import connectDatabase from '../config/database.js';

dotenv.config();

const categories = [
  {
    categoryName: 'Electronics',
    description: 'Chargers, audio gear, smart accessories, and everyday devices.',
  },
  {
    categoryName: 'Fashion',
    description: 'Daily essentials, bags, and wearable accessories.',
  },
  {
    categoryName: 'Home Appliances',
    description: 'Useful products for kitchens, rooms, and home care.',
  },
  {
    categoryName: 'Accessories',
    description: 'Small add-ons that complete a purchase.',
  },
];

const products = [
  {
    name: 'Wireless Charging Pad',
    categoryName: 'Electronics',
    price: 1499,
    stock: 30,
    estimatedDeliveryDays: 3,
    description: 'A compact fast wireless charger for compatible phones and earbuds.',
    imageUrl:
      'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Everyday Crossbody Bag',
    categoryName: 'Fashion',
    price: 2199,
    stock: 18,
    estimatedDeliveryDays: 5,
    description: 'A structured daily bag with organized storage for phone, wallet, and keys.',
    imageUrl:
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Smart LED Desk Lamp',
    categoryName: 'Home Appliances',
    price: 1899,
    stock: 24,
    estimatedDeliveryDays: 4,
    description: 'An adjustable desk lamp with warm, cool, and reading light modes.',
    imageUrl:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Braided USB-C Cable',
    categoryName: 'Accessories',
    price: 499,
    stock: 75,
    estimatedDeliveryDays: 2,
    description: 'A durable one-meter charging cable for USB-C devices.',
    imageUrl:
      'https://images.unsplash.com/photo-1609692814858-f7cd2f0afa4f?auto=format&fit=crop&w=900&q=80',
  },
];

async function seedSampleData() {
  await connectDatabase();

  const categoryMap = new Map();

  for (const categoryInput of categories) {
    const category = await Category.findOneAndUpdate(
      { categoryName: categoryInput.categoryName },
      {
        ...categoryInput,
        isActive: true,
      },
      {
        returnDocument: 'after',
        upsert: true,
      },
    );

    categoryMap.set(category.categoryName, category);
  }

  for (const productInput of products) {
    const category = categoryMap.get(productInput.categoryName);
    await Product.findOneAndUpdate(
      { name: productInput.name },
      {
        ...productInput,
        categoryId: category._id,
        isActive: true,
      },
      {
        returnDocument: 'after',
        upsert: true,
      },
    );
  }

  console.log('Sample categories and products seeded');
}

seedSampleData()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
