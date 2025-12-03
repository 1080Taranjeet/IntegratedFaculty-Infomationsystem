import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { connectDB } from '@/app/lib/db/mongoose';
import FacultyProfile from '@/app/lib/db/models/FacultyProfile';
import { completeFacultyProfileSchema } from '@/app/lib/db/schemas/faculty-profile.schema';
import mongoose from 'mongoose';
import { z } from 'zod';

// Helper function to generate audit log changes
function generateAuditChanges(oldData: any, newData: any) {
    const changes: any[] = [];

    Object.keys(newData).forEach(key => {
        if (JSON.stringify(oldData[key]) !== JSON.stringify(newData[key])) {
            changes.push({
                field: key,
                oldValue: oldData[key],
                newValue: newData[key]
            });
        }
    });

    return changes;
}

// GET single faculty profile
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        await connectDB();

        const { id } = params;

        // Check if id is valid ObjectId or facultyId
        const isObjectId = mongoose.Types.ObjectId.isValid(id);
        let query: { _id?: string; facultyId?: string; userId?: string } = isObjectId ? { _id: id } : { facultyId: id };

        // If user is not admin, they can only view their own profile
        if (session.user.role !== 'admin') {
            query = { ...query, userId: (session.user as any).id };
        }

        const profile = await FacultyProfile.findOne(query).lean();

        if (!profile) {
            return NextResponse.json(
                { error: 'Faculty profile not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: profile
        });
    } catch (error) {
        console.error('Error fetching faculty profile:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PUT - Update faculty profile
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        await connectDB();

        const { id } = params;
        const body = await request.json();

        // Check if id is valid ObjectId or facultyId
        const isObjectId = mongoose.Types.ObjectId.isValid(id);
        let query: { _id?: string; facultyId?: string; userId?: string } = isObjectId ? { _id: id } : { facultyId: id };

        // If user is not admin, they can only update their own profile
        if (session.user.role !== 'admin') {
            query = { ...query, userId: (session.user as any).id };
        }

        const existingProfile = await FacultyProfile.findOne(query);

        if (!existingProfile) {
            return NextResponse.json(
                { error: 'Faculty profile not found' },
                { status: 404 }
            );
        }

        // Validate update data (make some fields optional for update)
        const updateSchema = completeFacultyProfileSchema.partial();
        const validatedData = updateSchema.parse({
            ...existingProfile.toObject(),
            ...body,
            // Prevent changing these fields
            userId: existingProfile.userId,
            facultyId: existingProfile.facultyId
        });

        // Generate audit log changes
        const changes = generateAuditChanges(existingProfile.toObject(), validatedData);

        // Update profile with audit log
        const updatedProfile = await FacultyProfile.findOneAndUpdate(
            query,
            {
                ...validatedData,
                $push: {
                    auditLog: {
                        action: 'Profile updated',
                        performedBy: (session.user as any).id,
                        performedByName: session.user.name || 'Unknown',
                        performedByRole: session.user.role,
                        timestamp: new Date(),
                        changes
                    }
                }
            },
            { new: true, runValidators: true }
        );

        return NextResponse.json({
            success: true,
            message: 'Faculty profile updated successfully',
            data: updatedProfile
        });
    } catch (error) {
        console.error('Error updating faculty profile:', error);

        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Validation failed', details: error.issues },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PATCH - Update specific fields (like status)
export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Only admins can change status
        if (session.user.role !== 'admin') {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            );
        }

        await connectDB();

        const { id } = params;
        const body = await request.json();

        const existingProfile = await FacultyProfile.findById(id);

        if (!existingProfile) {
            return NextResponse.json(
                { error: 'Faculty profile not found' },
                { status: 404 }
            );
        }

        const updatedProfile = await FacultyProfile.findByIdAndUpdate(
            id,
            {
                ...body,
                $push: {
                    auditLog: {
                        action: 'Status updated',
                        performedBy: (session.user as any).id,
                        performedByName: session.user.name || 'Admin',
                        performedByRole: 'admin',
                        timestamp: new Date(),
                        changes: [{
                            field: 'status',
                            oldValue: existingProfile.status,
                            newValue: body.status
                        }]
                    }
                }
            },
            { new: true }
        );

        return NextResponse.json({
            success: true,
            message: 'Faculty profile updated successfully',
            data: updatedProfile
        });
    } catch (error) {
        console.error('Error updating faculty profile:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// DELETE - Remove faculty profile
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        await connectDB();

        const { id } = params;

        const deletedProfile = await FacultyProfile.findByIdAndDelete(id);

        if (!deletedProfile) {
            return NextResponse.json(
                { error: 'Faculty profile not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: 'Faculty profile deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting faculty profile:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}