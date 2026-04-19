import dotenv from 'dotenv';
import connectDatabase from '../config/database.js';
import User from '../models/User.js';

dotenv.config();

async function seedAdmin() {
  await connectDatabase();

  const name = process.env.ADMIN_NAME || 'ShopEZ Admin';
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required');
  }

  const existingAdmin = await User.findOne({ email });

  if (existingAdmin) {
    existingAdmin.name = name;
    existingAdmin.role = 'admin';

    if (password) {
      existingAdmin.password = password;
    }

    await existingAdmin.save();
    console.log(`Admin user updated: ${email}`);
    return;
  }

  await User.create({
    name,
    email,
    password,
    role: 'admin',
  });

  console.log(`Admin user created: ${email}`);
}

seedAdmin()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = await import('mongoose');
    await mongoose.default.connection.close();
  });
