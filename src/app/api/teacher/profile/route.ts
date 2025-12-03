// @/app/api/teacher/profile/route.tsx
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { connectDB } from '@/app/lib/db/mongoose';
import FacultyProfile from '@/app/lib/db/models/FacultyProfile';
import { completeFacultyProfileSchema } from '@/app/lib/db/schemas/faculty-profile.schema';

// Helper to generate faculty ID
function generateFacultyId() {
  const date = new Date();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `FAC-${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${random}`;
}

// Helper to generate audit log changes
function generateAuditChanges(oldData: any, newData: any, prefix = '') {
  const changes: any[] = [];
  
  Object.keys(newData).forEach(key => {
    const fullPath = prefix ? `${prefix}.${key}` : key;
    const oldValue = oldData?.[key];
    const newValue = newData[key];
    
    if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      changes.push({
        field: fullPath,
        oldValue,
        newValue
      });
    }
  });
  
  return changes;
}

// GET: Fetch profile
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

    const profile = await FacultyProfile.findOne({ 
      userId: (session.user as any).id 
    });

    if (!profile) {
      return NextResponse.json({
        success: true,
        data: null
      });
    }

    return NextResponse.json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST: Create new profile
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();
    
    // Generate faculty ID if not provided
    if (!body.facultyId) {
      body.facultyId = generateFacultyId();
    }

    // Add user ID
    body.userId = (session.user as any).id;
    
    const validatedData = completeFacultyProfileSchema.parse(body);
    
    // Create audit log entry
    validatedData.auditLog = [{
      action: 'Profile created',
      performedBy: (session.user as any).id,
      performedByName: session.user.name || 'Teacher',
      performedByRole: 'teacher',
      timestamp: new Date(),
      changes: []
    }];

    const profile = await FacultyProfile.create(validatedData);

    return NextResponse.json({
      success: true,
      message: 'Profile created successfully',
      data: profile
    });
  } catch (error: any) {
    console.error('Error creating profile:', error);
    
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT: Update entire profile
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();
    
    // Get existing profile
    const existingProfile = await FacultyProfile.findOne({ 
      userId: (session.user as any).id 
    });

    if (!existingProfile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    // Validate data
    const validatedData = completeFacultyProfileSchema.parse({
      ...existingProfile.toObject(),
      ...body,
      userId: (session.user as any).id, // Keep user ID
      facultyId: existingProfile.facultyId, // Keep faculty ID
      _id: existingProfile._id // Keep MongoDB ID
    });

    // Generate audit log changes
    const changes = generateAuditChanges(existingProfile.toObject(), validatedData);
    
    // Update with audit log
    const updatedProfile = await FacultyProfile.findByIdAndUpdate(
      existingProfile._id,
      {
        ...validatedData,
        $push: {
          auditLog: {
            action: 'Profile updated',
            performedBy: (session.user as any).id,
            performedByName: session.user.name || 'Teacher',
            performedByRole: 'teacher',
            timestamp: new Date(),
            changes
          }
        }
      },
      { new: true, runValidators: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedProfile
    });
  } catch (error: any) {
    console.error('Error updating profile:', error);
    
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PATCH: Update specific section (Create if not exists)
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();
    const { section, data } = body;
    
    if (!section || !data) {
      return NextResponse.json(
        { error: 'Section and data are required' },
        { status: 400 }
      );
    }

    // Get existing profile
    const existingProfile = await FacultyProfile.findOne({ 
      userId: (session.user as any).id 
    });

    if (!existingProfile) {
      // === CREATE NEW PROFILE WITH SECTION DATA ===
      
      // Generate faculty ID
      const facultyId = generateFacultyId();
      
      // Create default profile structure
      const defaultProfileData = {
        userId: (session.user as any).id,
        facultyId: facultyId,
        section1_basicProfile: {
          fullName: '',
          gender: 'Other',
          dateOfBirth: new Date('1990-01-01'),
          contactMobile: '',
          contactEmail: (session.user as any).email || '',
          address: '',
        },
        section2_employment: {
          designation: 'Assistant Professor',
          department: 'CSE',
          dateOfJoining: new Date(),
          dateOfJoiningDesignation: new Date(),
          experienceYears: { teaching: 0, research: 0, industry: 0 },
          employmentType: 'Permanent',
        },
        section3_qualifications: {
          ug: { degree: '', specialization: '', institution: '', year: new Date().getFullYear() },
          pg: { degree: '', specialization: '', institution: '', year: new Date().getFullYear() },
          certifications: [],
        },
        section4_teaching: { coursesTaught: [], studentFeedbackScore: undefined },
        section5_research: {
          publications: [],
          books: [],
          patents: [],
          researchGuidance: { phdSupervised: 0, pgSupervised: 0, ugSupervised: 0 },
          citationMetrics: {},
        },
        section6_projects: { sponsoredProjects: [], consultancyWork: [] },
        section7_fdps: { attended: [], conducted: [] },
        section8_responsibilities: { roles: [], committees: [] },
        section9_awards: [],
        section10_memberships: [],
        section11_reports: {
          includeInFacultyList: true,
          includeInQualificationMatrix: true,
          includeInExperienceMatrix: true,
        },
        status: 'Draft',
        auditLog: [],
      };
      
      // Override with the provided section data
      defaultProfileData[section] = data;
      
      // Add audit log for creation
      defaultProfileData.auditLog = [{
        action: `Profile created with ${section.replace('section', '').replace(/_/g, ' ')}`,
        performedBy: (session.user as any).id,
        performedByName: session.user.name || 'Teacher',
        performedByRole: 'teacher',
        timestamp: new Date(),
        changes: []
      }];
      
      // Validate and create
      const validatedData = completeFacultyProfileSchema.parse(defaultProfileData);
      const newProfile = await FacultyProfile.create(validatedData);
      
      return NextResponse.json({
        success: true,
        message: 'Section saved successfully (profile created)',
        data: newProfile
      });
    } else {
      // === UPDATE EXISTING PROFILE ===
      
      // Generate audit log changes
      const oldData = existingProfile.get(section);
      const changes = generateAuditChanges(oldData, data, section);
      
      // Update specific section
      const updateQuery: any = {
        $set: { [section]: data },
        $push: {
          auditLog: {
            action: `${section.replace('section', '').replace(/_/g, ' ')} updated`,
            performedBy: (session.user as any).id,
            performedByName: session.user.name || 'Teacher',
            performedByRole: 'teacher',
            timestamp: new Date(),
            changes
          }
        }
      };

      const updatedProfile = await FacultyProfile.findOneAndUpdate(
        { userId: (session.user as any).id },
        updateQuery,
        { new: true }
      );

      return NextResponse.json({
        success: true,
        message: 'Section updated successfully',
        data: updatedProfile
      });
    }
  } catch (error: any) {
    console.error('Error updating section:', error);
    
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}