// src/app/api/auth/signup/route.ts
import { NextRequest, NextResponse } from 'next/server';
import User from '@/app/lib/db/models/User';
import { userCreateSchema } from '@/app/lib/db/schemas/user.schema';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { connectDB } from '@/app/lib/db/mongoose';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    
    const body = await req.json();
    const validatedData = userCreateSchema.parse(body);
    
    const existingUser = await User.findOne({ 
      email: validatedData.email.toLowerCase().trim() 
    });
    
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }
    
    const hashedPassword = await bcrypt.hash(validatedData.password, 12);
    
    const user = await User.create({
      email: validatedData.email.toLowerCase().trim(),
      password: hashedPassword,
      role: validatedData.role,
      isApproved: false, // Always false for new registrations
    });
    
    const userResponse = user.toJSON();
    delete (userResponse as any).password;
    
    return NextResponse.json(
      { 
        message: 'User created successfully. Awaiting admin approval.',
        user: userResponse 
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }
    
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}