// src/app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import User from '@/app/lib/db/models/User';
import { userUpdateSchema, userCreateSchema } from '@/app/lib/db/schemas/user.schema';
import { auth } from '@/app/lib/auth';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/app/lib/db/mongoose';
import { z } from 'zod';

// GET /api/users - Get all users (Admin only)
export async function GET(req: NextRequest) {
    try {
        await connectDB();
        const session = await auth();

        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const role = searchParams.get('role');
        const isApproved = searchParams.get('isApproved');

        const filter: any = {};
        if (role) filter.role = role;
        if (isApproved !== null) filter.isApproved = isApproved === 'true';

        const users = await User.find(filter).select('-password').sort({ createdAt: -1 });

        return NextResponse.json({ users });
    } catch (error) {
        console.error('Get users error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PATCH /api/users - Bulk update (Admin only)
export async function PATCH(req: NextRequest) {
    try {
        await connectDB();
        const session = await auth();

        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { userIds, updates } = body;

        if (!Array.isArray(userIds) || !updates) {
            return NextResponse.json(
                { error: 'Invalid request format' },
                { status: 400 }
            );
        }

        const validatedUpdates = userUpdateSchema.parse(updates);

        const result = await User.updateMany(
            { _id: { $in: userIds } },
            { $set: validatedUpdates }
        );

        return NextResponse.json({
            message: 'Users updated successfully',
            modifiedCount: result.modifiedCount
        });
    } catch (error) {
        console.error('Bulk update error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST /api/users - Create user (Admin only)
export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const session = await auth();

        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const validatedData = userCreateSchema.parse(body);

        const existingUser = await User.findOne({
            email: validatedData.email.toLowerCase().trim()
        });

        if (existingUser) {
            return NextResponse.json(
                { error: 'Email already exists' },
                { status: 409 }
            );
        }

        const hashedPassword = await bcrypt.hash(validatedData.password, 12);

        const user = await User.create({
            email: validatedData.email.toLowerCase().trim(),
            password: hashedPassword,
            role: validatedData.role,
            isApproved: validatedData.isApproved,
        });

        const userResponse = user.toJSON();
        delete (userResponse as any).password;

        return NextResponse.json({ user: userResponse }, { status: 201 });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Validation failed', details: error.issues },
                { status: 400 }
            );
        }

        console.error('Create user error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}