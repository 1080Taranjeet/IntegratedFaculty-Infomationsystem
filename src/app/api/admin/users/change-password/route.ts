import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/app/lib/auth';
import { connectDB } from '@/app/lib/db/mongoose';
import User from '@/app/lib/db/models/User';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

// Validation schema
const changePasswordSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 
      'Password must contain at least one uppercase, one lowercase, and one number')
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
    const validatedData = changePasswordSchema.parse(body);

    // Find user
    const user = await User.findById(validatedData.userId);
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(validatedData.newPassword, 12);

    // Update password
    user.password = hashedPassword;
    await user.save();

    // Return response without password
    const userResponse = user.toObject();
    delete (userResponse as any).password;

    return NextResponse.json({
      success: true,
      message: 'Password reset successfully',
      user: userResponse
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error changing password:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}