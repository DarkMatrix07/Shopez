import dotenv from 'dotenv';
import connectDatabase from '../config/database.js';
import User from '../models/User.js';

dotenv.config();

async function seedCustomer() {
  await connectDatabase();

  const name = process.env.CUSTOMER_NAME || 'ShopEZ Customer';
  const email = process.env.CUSTOMER_EMAIL;
  const password = process.env.CUSTOMER_PASSWORD;

  if (!email || !password) {
    throw new Error('CUSTOMER_EMAIL and CUSTOMER_PASSWORD are required');
  }

  const existing = await User.findOne({ email });

  if (existing) {
    existing.name = name;
    existing.role = 'customer';
    if (password) existing.password = password;
    await existing.save();
    console.log(`Customer user updated: ${email}`);
    return;
  }

  await User.create({ name, email, password, role: 'customer' });
  console.log(`Customer user created: ${email}`);
}

seedCustomer()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = await import('mongoose');
    await mongoose.default.connection.close();
  });
