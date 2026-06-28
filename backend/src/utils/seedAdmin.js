require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');

async function run() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in your .env file before seeding.');
    process.exit(1);
  }

  await connectDB();

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const admin = await Admin.findOneAndUpdate(
    { email: ADMIN_EMAIL.toLowerCase().trim() },
    { name: ADMIN_NAME || 'Admin', email: ADMIN_EMAIL.toLowerCase().trim(), passwordHash },
    { upsert: true, new: true }
  );

  console.log(`Admin ready -> ${admin.email}`);
  console.log('You can now log in with the email/password set in your .env file.');
  process.exit(0);
}

run().catch((err) => {
  console.error('Failed to seed admin:', err.message);
  process.exit(1);
});
