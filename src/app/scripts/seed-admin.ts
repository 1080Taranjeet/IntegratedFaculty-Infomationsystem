// src/app/scripts/seed-admin.ts
import { connectDB, disconnectDB } from '@/app/lib/db/mongoose';
import User from '@/app/lib/db/models/User';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function seedAdmin() {
  console.log('🌱 Seeding admin user...\n');

  try {
    await connectDB();

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@techsdg.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@2024!';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log(`⚠️ Admin user already exists: ${adminEmail}`);
      await disconnectDB();
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 12);

    const adminUser = await User.create({
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      isApproved: true,
    });

    console.log(`✅ Admin user created successfully!`);
    console.log(`   Email: ${adminUser.email}`);
    console.log(`   Role: ${adminUser.role}`);
    console.log(`   Approved: ${adminUser.isApproved}`);
    console.log(`\n🔐 Please change the default password after first login.`);

    await disconnectDB();
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    await disconnectDB();
    process.exit(1);
  }
}

seedAdmin();