import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/app/lib/auth';
import { connectDB } from '@/app/lib/db/mongoose';
import User from '@/app/lib/db/models/User';
import { z } from 'zod';

// Validation schema
const changeEmailSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  newEmail: z.string().email('Invalid email format')
});

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }

    await connectDB();

    // Parse and validate request body
    const body = await req.json();
    const validatedData = changeEmailSchema.parse(body);

    // Check if new email already exists
    const existingUser = await User.findOne({ 
      email: validatedData.newEmail.toLowerCase().trim() 
    });

    if (existingUser && existingUser._id.toString() !== validatedData.userId) {
      return NextResponse.json(
        { error: 'Email already in use by another account' },
        { status: 409 }
      );
    }

    // Find and update user
    const user = await User.findById(validatedData.userId);
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Update email
    user.email = validatedData.newEmail.toLowerCase().trim();
    await user.save();

    // Return response without password
    const userResponse = user.toObject();
    delete (userResponse as any).password;

    return NextResponse.json({
      success: true,
      message: 'Email updated successfully',
      user: userResponse
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error changing email:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}