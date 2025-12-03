import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { connectDB } from '@/app/lib/db/mongoose';
import FacultyProfile from '@/app/lib/db/models/FacultyProfile';
import { completeFacultyProfileSchema } from '@/app/lib/db/schemas/faculty-profile.schema';
import { z } from 'zod';

// GET all faculty profiles (with pagination and filtering)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const department = searchParams.get('department');
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    const skip = (page - 1) * limit;

    // Build query
    const query: any = {};
    
    if (department) {
      query['section2_employment.department'] = department;
    }
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { 'section1_basicProfile.fullName': { $regex: search, $options: 'i' } },
        { facultyId: { $regex: search, $options: 'i' } },
        { 'section1_basicProfile.contactEmail': { $regex: search, $options: 'i' } }
      ];
    }

    // If user is not admin, only show their own profile
    if (session.user.role !== 'admin') {
      query.userId = (session.user as any).id;
    }

    const [profiles, total] = await Promise.all([
      FacultyProfile.find(query)
        .skip(skip)
        .limit(limit)
        .sort({ updatedAt: -1 })
        .lean(),
      FacultyProfile.countDocuments(query)
    ]);

    return NextResponse.json({
      success: true,
      data: profiles,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching faculty profiles:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new faculty profile
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Only admins can create profiles for other users
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    await connectDB();

    const body = await request.json();
    
    // Validate with Zod schema
    const validatedData = completeFacultyProfileSchema.parse(body);

    // Check if faculty ID already exists
    const existingProfile = await FacultyProfile.findOne({ 
      facultyId: validatedData.facultyId 
    });
    
    if (existingProfile) {
      return NextResponse.json(
        { error: 'Faculty ID already exists' },
        { status: 400 }
      );
    }

    // Check if user already has a profile
    const existingUserProfile = await FacultyProfile.findOne({ 
      userId: validatedData.userId 
    });
    
    if (existingUserProfile) {
      return NextResponse.json(
        { error: 'User already has a faculty profile' },
        { status: 400 }
      );
    }

    // Create profile with audit log
    const profile = await FacultyProfile.create({
      ...validatedData,
      auditLog: [{
        action: 'Profile created',
        performedBy: (session.user as any).id,
        performedByName: session.user.name || 'System',
        performedByRole: session.user.role,
        timestamp: new Date(),
        changes: []
      }]
    });

    return NextResponse.json(
      { 
        success: true, 
        message: 'Faculty profile created successfully',
        data: profile 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating faculty profile:', error);
    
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