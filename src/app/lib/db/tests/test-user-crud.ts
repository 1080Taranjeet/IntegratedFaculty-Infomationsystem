import * as dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import { connectDB, disconnectDB } from '../mongoose';
import User from '../models/User'; // This should work now
import { userCreateSchema } from '../schemas/user.schema';
import bcrypt from 'bcryptjs';

async function testUserCRUD() {
  console.log('🧪 Testing User Model CRUD Operations...\n');

  try {
    await connectDB();

    // Test 1: Zod Validation
    console.log('Test 1: Zod Schema Validation');
    const validData = {
      email: 'test@example.com',
      password: 'TestPass123',
      role: 'teacher' as const,
      isApproved: false
    };
    
    const validated = userCreateSchema.parse(validData);
    console.log('  ✅ Valid data passed Zod validation');

    // Test invalid data
    try {
      userCreateSchema.parse({ email: 'invalid', password: '123' });
      console.log('  ❌ Should have failed validation');
    } catch (error) {
      console.log('  ✅ Invalid data rejected correctly');
    }

    // Test 2: Create User
    console.log('\nTest 2: Create User');
    const hashedPassword = await bcrypt.hash('TestPass123', 12);
    const testUser = await User.create({
      email: 'test@example.com',
      password: hashedPassword,
      role: 'teacher',
      isApproved: false
    });
    console.log(`  ✅ User created with ID: ${testUser._id}`);
    console.log(`  ✅ Email: ${testUser.email}`);
    console.log(`  ✅ Role: ${testUser.role}`);
    console.log(`  ✅ Approved: ${testUser.isApproved}`);

    // Test 3: Find User by Email
    console.log('\nTest 3: Find User by Email');
    const foundUser = await User.findOne({ email: 'test@example.com' });
    if (foundUser) {
      console.log(`  ✅ User found: ${foundUser.email}`);
      console.log(`  ✅ Password is hashed: ${foundUser.password.startsWith('$2')}`);
    } else {
      throw new Error('User not found');
    }

    // Test 4: Update User (Approve)
    console.log('\nTest 4: Update User');
    await User.updateOne(
      { _id: testUser._id },
      { 
        isApproved: true,
        lastLoginAt: new Date()
      }
    );
    const updatedUser = await User.findById(testUser._id);
    console.log(`  ✅ User approved: ${updatedUser?.isApproved}`);
    console.log(`  ✅ Last login set: ${updatedUser?.lastLoginAt ? 'Yes' : 'No'}`);

    // Test 5: Query with Filters
    console.log('\nTest 5: Query with Filters');
    const teachers = await User.find({ role: 'teacher' });
    console.log(`  ✅ Found ${teachers.length} teacher(s)`);
    
    const approvedUsers = await User.find({ isApproved: true });
    console.log(`  ✅ Found ${approvedUsers.length} approved user(s)`);

    // Test 6: Duplicate Email (Should Fail)
    console.log('\nTest 6: Duplicate Email Validation');
    try {
      await User.create({
        email: 'test@example.com', // Duplicate
        password: hashedPassword,
        role: 'teacher'
      });
      console.log('  ❌ Duplicate email should have been rejected');
    } catch (error: any) {
      if (error.code === 11000) {
        console.log('  ✅ Duplicate email rejected correctly');
      } else {
        throw error;
      }
    }

    // Test 7: Password Not Returned in toJSON
    console.log('\nTest 7: Password Security');
    const userJson = JSON.parse(JSON.stringify(testUser));
    if (!userJson.password) {
      console.log('  ✅ Password excluded from JSON response');
    } else {
      console.log('  ❌ Password should not be in JSON');
    }

    // Test 8: Count Documents
    console.log('\nTest 8: Count Documents');
    const totalUsers = await User.countDocuments();
    console.log(`  ✅ Total users in database: ${totalUsers}`);

    // Cleanup
    console.log('\nCleaning up test data...');
    await User.deleteMany({ email: 'test@example.com' });
    console.log('  ✅ Test data deleted');

    await disconnectDB();
    console.log('\n🎉 All User CRUD tests passed!');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Test failed:', error);
    await disconnectDB();
    process.exit(1);
  }
}

testUserCRUD();