// @/app/api/teacher/profile/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { connectDB } from '@/app/lib/db/mongoose';
import FacultyProfile from '@/app/lib/db/models/FacultyProfile';
import { completeFacultyProfileSchema } from '@/app/lib/db/schemas/faculty-profile.schema';
import { z } from 'zod';

// Helper to generate valid faculty ID matching schema
function generateValidFacultyId() {
  const departments = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'GEN'];
  const randomDept = departments[Math.floor(Math.random() * departments.length)];
  const random = Math.floor(Math.random() * 900) + 100; // 100-999
  return `${randomDept}-FAC-${random}`;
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

// Update the preprocessIncomingData function to handle ALL date fields
function preprocessIncomingData(data: any, session: any) {
  const processed = { ...data };

  // Helper function to safely convert string to Date
  const convertToDate = (value: any): Date | undefined => {
    if (!value) return undefined;
    if (value instanceof Date) return value;
    if (typeof value === 'string') {
      const date = new Date(value);
      return isNaN(date.getTime()) ? undefined : date;
    }
    return undefined;
  };

  // Section 1: Basic Profile
  if (processed.section1_basicProfile?.dateOfBirth) {
    processed.section1_basicProfile.dateOfBirth = convertToDate(processed.section1_basicProfile.dateOfBirth);
  }

  // Section 2: Employment
  if (processed.section2_employment) {
    if (processed.section2_employment.dateOfJoining) {
      processed.section2_employment.dateOfJoining = convertToDate(processed.section2_employment.dateOfJoining);
    }
    if (processed.section2_employment.dateOfJoiningDesignation) {
      processed.section2_employment.dateOfJoiningDesignation = convertToDate(processed.section2_employment.dateOfJoiningDesignation);
    }
  }

  // Section 4: Teaching - course dates (if any)
  if (processed.section4_teaching?.coursesTaught) {
    processed.section4_teaching.coursesTaught = processed.section4_teaching.coursesTaught.map((course: any) => ({
      ...course,
      // Academic year should remain as string
    }));
  }

  // Section 5: Research - patent filing dates
  if (processed.section5_research?.patents) {
    processed.section5_research.patents = processed.section5_research.patents.map((patent: any) => ({
      ...patent,
      filingDate: convertToDate(patent.filingDate)
    }));
  }

  // Section 6: Projects - consultancy work completion dates
  if (processed.section6_projects?.consultancyWork) {
    processed.section6_projects.consultancyWork = processed.section6_projects.consultancyWork.map((work: any) => ({
      ...work,
      completionDate: convertToDate(work.completionDate)
    }));
  }

  // Section 7: FDPs - dates
  if (processed.section7_fdps?.attended) {
    processed.section7_fdps.attended = processed.section7_fdps.attended.map((fdp: any) => ({
      ...fdp,
      fromDate: convertToDate(fdp.fromDate),
      toDate: convertToDate(fdp.toDate)
    }));
  }

  if (processed.section7_fdps?.conducted) {
    processed.section7_fdps.conducted = processed.section7_fdps.conducted.map((fdp: any) => ({
      ...fdp,
      date: convertToDate(fdp.date)
    }));
  }

  // Section 8: Responsibilities - dates
  if (processed.section8_responsibilities?.roles) {
    processed.section8_responsibilities.roles = processed.section8_responsibilities.roles.map((role: any) => ({
      ...role,
      fromDate: convertToDate(role.fromDate),
      toDate: convertToDate(role.toDate)
    }));
  }

  if (processed.section8_responsibilities?.committees) {
    processed.section8_responsibilities.committees = processed.section8_responsibilities.committees.map((committee: any) => ({
      ...committee,
      fromDate: convertToDate(committee.fromDate),
      toDate: convertToDate(committee.toDate)
    }));
  }

  // Ensure minimum string lengths and required fields
  if (processed.section1_basicProfile) {
    if (!processed.section1_basicProfile.fullName || processed.section1_basicProfile.fullName.length < 3) {
      processed.section1_basicProfile.fullName = session?.user?.name || 'New Faculty Member';
    }
    if (!processed.section1_basicProfile.contactMobile || !/^[0-9]{10}$/.test(processed.section1_basicProfile.contactMobile)) {
      processed.section1_basicProfile.contactMobile = '0000000000';
    }
    if (!processed.section1_basicProfile.address || processed.section1_basicProfile.address.length < 10) {
      processed.section1_basicProfile.address = 'Address to be updated by faculty member';
    }
    if (!processed.section1_basicProfile.contactEmail) {
      processed.section1_basicProfile.contactEmail = session?.user?.email || '';
    }
  }

  // Ensure qualification fields meet minimum lengths
  if (processed.section3_qualifications) {
    if (processed.section3_qualifications.ug) {
      processed.section3_qualifications.ug.degree = processed.section3_qualifications.ug.degree || 'Bachelor\'s Degree';
      processed.section3_qualifications.ug.specialization = processed.section3_qualifications.ug.specialization || 'General';
      processed.section3_qualifications.ug.institution = processed.section3_qualifications.ug.institution || 'University';
      if (!processed.section3_qualifications.ug.year || processed.section3_qualifications.ug.year < 1950) {
        processed.section3_qualifications.ug.year = new Date().getFullYear() - 10;
      }
    }

    if (processed.section3_qualifications.pg) {
      processed.section3_qualifications.pg.degree = processed.section3_qualifications.pg.degree || 'Master\'s Degree';
      processed.section3_qualifications.pg.specialization = processed.section3_qualifications.pg.specialization || 'General';
      processed.section3_qualifications.pg.institution = processed.section3_qualifications.pg.institution || 'University';
      if (!processed.section3_qualifications.pg.year || processed.section3_qualifications.pg.year < 1950) {
        processed.section3_qualifications.pg.year = new Date().getFullYear() - 5;
      }
    }
  }

  return processed;
}

// Helper to create skeleton profile for new teachers
function createSkeletonProfile(session: any) {
  const currentYear = new Date().getFullYear();
  const tenYearsAgo = currentYear - 10;

  return {
    userId: (session.user as any).id,
    facultyId: generateValidFacultyId(),
    section1_basicProfile: {
      fullName: session.user.name || 'New Faculty Member',
      gender: 'Other',
      dateOfBirth: new Date(`${tenYearsAgo - 20}-01-01`),
      contactMobile: '0000000000',
      contactEmail: session.user.email || '',
      address: 'Address to be updated by faculty member',
      photographUrl: 'https://tse1.mm.bing.net/th/id/OIP.53tpipDfpRLX8XWq8Z-egQHaHZ?pid=Api&P=0&h=220'
    },
    section2_employment: {
      designation: 'Assistant Professor',
      department: 'CSE',
      dateOfJoining: new Date(),
      dateOfJoiningDesignation: new Date(),
      experienceYears: {
        teaching: 0,
        research: 0,
        industry: 0
      },
      employmentType: 'Permanent'
    },
    section3_qualifications: {
      ug: {
        degree: 'Bachelor\'s Degree',
        specialization: 'General',
        institution: 'University',
        year: tenYearsAgo + 4
      },
      pg: {
        degree: 'Master\'s Degree',
        specialization: 'General',
        institution: 'University',
        year: tenYearsAgo + 2
      },
      certifications: []
    },
    section4_teaching: {
      coursesTaught: [],
      studentFeedbackScore: undefined
    },
    section5_research: {
      publications: [],
      books: [],
      patents: [],
      researchGuidance: {
        phdSupervised: 0,
        pgSupervised: 0,
        ugSupervised: 0
      },
      citationMetrics: {}
    },
    section6_projects: {
      sponsoredProjects: [],
      consultancyWork: []
    },
    section7_fdps: {
      attended: [],
      conducted: []
    },
    section8_responsibilities: {
      roles: [],
      committees: []
    },
    section9_awards: [],
    section10_memberships: [],
    section11_reports: {
      includeInFacultyList: true,
      includeInQualificationMatrix: true,
      includeInExperienceMatrix: true
    },
    status: 'Draft',
    auditLog: []
  };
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
        data: null,
        message: 'No profile found'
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

// POST: Create new profile (with proper validation and preprocessing)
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

    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        { error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }

    // Check if profile already exists
    const existingProfile = await FacultyProfile.findOne({
      userId: (session.user as any).id
    });

    if (existingProfile) {
      return NextResponse.json(
        {
          error: 'Profile already exists',
          message: 'Use PUT or PATCH to update existing profile'
        },
        { status: 409 }
      );
    }

    // Preprocess data (convert dates, ensure minimum lengths)
    const processedData = preprocessIncomingData(body, session);

    // Generate faculty ID if not provided or invalid
    if (!processedData.facultyId || !/^[A-Z]+-FAC-\d{3,}$/.test(processedData.facultyId)) {
      processedData.facultyId = generateValidFacultyId();
    }

    // Add user ID and ensure required fields
    processedData.userId = (session.user as any).id;

    // Set default status if not provided
    if (!processedData.status) {
      processedData.status = 'Draft';
    }

    // Create audit log entry
    processedData.auditLog = [{
      action: 'Profile created',
      performedBy: (session.user as any).id,
      performedByName: session.user.name || 'Teacher',
      performedByRole: 'teacher',
      timestamp: new Date(),
      changes: []
    }];

    // Validate with Zod
    const validatedData = completeFacultyProfileSchema.parse(processedData);

    // Create profile
    const profile = await FacultyProfile.create(validatedData);

    return NextResponse.json({
      success: true,
      message: 'Profile created successfully',
      data: profile
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating profile:', error);

    if (error.name === 'ZodError') {
      return NextResponse.json(
        {
          error: 'Validation failed',
          message: 'Please check your input data',
          details: error.errors.map((err: any) => ({
            field: err.path.join('.'),
            message: err.message
          }))
        },
        { status: 400 }
      );
    }

    if (error.code === 11000) { // MongoDB duplicate key error
      return NextResponse.json(
        {
          error: 'Duplicate entry',
          message: 'A profile with this faculty ID or user ID already exists'
        },
        { status: 409 }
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

    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        { error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }

    // Get existing profile
    const existingProfile = await FacultyProfile.findOne({
      userId: (session.user as any).id
    });

    if (!existingProfile) {
      return NextResponse.json(
        { error: 'Profile not found. Use POST to create a new profile.' },
        { status: 404 }
      );
    }

    // Preprocess data
    const processedData = preprocessIncomingData(body, session);

    // Keep immutable fields from existing profile
    processedData.userId = (session.user as any).id;
    processedData.facultyId = existingProfile.facultyId;
    processedData._id = existingProfile._id;

    // Preserve audit log and timestamps
    const existingAuditLog = existingProfile.auditLog || [];

    // Validate data
    const validatedData = completeFacultyProfileSchema.parse({
      ...existingProfile.toObject(),
      ...processedData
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
            $each: [{
              action: 'Profile updated',
              performedBy: (session.user as any).id,
              performedByName: session.user.name || 'Teacher',
              performedByRole: 'teacher',
              timestamp: new Date(),
              changes
            }],
            $position: 0
          }
        }
      },
      {
        new: true,
        runValidators: true,
        context: 'query'
      }
    );

    if (!updatedProfile) {
      return NextResponse.json(
        { error: 'Failed to update profile' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedProfile
    });
  } catch (error: any) {
    console.error('Error updating profile:', error);

    if (error.name === 'ZodError') {
      return NextResponse.json(
        {
          error: 'Validation failed',
          message: 'Please check your input data',
          details: error.errors.map((err: any) => ({
            field: err.path.join('.'),
            message: err.message
          }))
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PATCH: Update specific section (Create skeleton profile if not exists)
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

    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        { error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }

    const { section, data, status } = body;

    if (!section && !status) {
      return NextResponse.json(
        { error: 'Either section/data or status is required' },
        { status: 400 }
      );
    }

    // Get existing profile
    const existingProfile = await FacultyProfile.findOne({
      userId: (session.user as any).id
    });

    if (!existingProfile) {
      // === CREATE NEW SKELETON PROFILE ===
      if (status) {
        // If only updating status on non-existent profile, create skeleton first
        const skeletonProfile = createSkeletonProfile(session);
        skeletonProfile.status = status;

        const validatedData = completeFacultyProfileSchema.parse(skeletonProfile);
        const newProfile = await FacultyProfile.create(validatedData);

        return NextResponse.json({
          success: true,
          message: 'Profile created and status updated successfully',
          data: newProfile
        }, { status: 201 });
      }

      if (!data) {
        return NextResponse.json(
          { error: 'Profile not found and no data provided to create one' },
          { status: 404 }
        );
      }

      // Create skeleton profile with provided section data
      const skeletonProfile = createSkeletonProfile(session);

      // Preprocess the section data before validation
      const processedSectionData = preprocessSectionData(section, data, session);

      // Validate the section data
      const sectionSchema = completeFacultyProfileSchema.shape[section as keyof typeof completeFacultyProfileSchema.shape];
      if (!sectionSchema) {
        return NextResponse.json(
          { error: `Invalid section: ${section}` },
          { status: 400 }
        );
      }

      const validatedSectionData = sectionSchema.parse(processedSectionData);
      skeletonProfile[section] = validatedSectionData;

      // Validate complete profile
      const validatedData = completeFacultyProfileSchema.parse(skeletonProfile);
      const newProfile = await FacultyProfile.create(validatedData);

      return NextResponse.json({
        success: true,
        message: 'Profile created successfully',
        data: newProfile
      }, { status: 201 });
    }

    // === UPDATE EXISTING PROFILE ===

    if (status) {
      // Update only status
      const validStatuses = ['Draft', 'Submitted', 'Approved', 'Deactivated'];
      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          { error: 'Invalid status value' },
          { status: 400 }
        );
      }

      const updatedProfile = await FacultyProfile.findByIdAndUpdate(
        existingProfile._id,
        {
          status,
          $push: {
            auditLog: {
              action: `Status changed to ${status}`,
              performedBy: (session.user as any).id,
              performedByName: session.user.name || 'Teacher',
              performedByRole: 'teacher',
              timestamp: new Date(),
              changes: [{
                field: 'status',
                oldValue: existingProfile.status,
                newValue: status
              }]
            }
          }
        },
        { new: true }
      );

      return NextResponse.json({
        success: true,
        message: 'Status updated successfully',
        data: updatedProfile
      });
    }

    if (!data) {
      return NextResponse.json(
        { error: 'Data is required for section update' },
        { status: 400 }
      );
    }

    // Preprocess the section data (convert string dates to Date objects)
    const processedSectionData = preprocessSectionData(section, data, session);

    // Generate audit log changes
    const oldData = existingProfile.get(section);
    const changes = generateAuditChanges(oldData, processedSectionData, section);

    // Validate section data
    const sectionSchema = completeFacultyProfileSchema.shape[section as keyof typeof completeFacultyProfileSchema.shape];
    if (!sectionSchema) {
      return NextResponse.json(
        { error: `Invalid section: ${section}` },
        { status: 400 }
      );
    }

    const validatedSectionData = sectionSchema.parse(processedSectionData);

    // Update specific section
    const updatedProfile = await FacultyProfile.findOneAndUpdate(
      { userId: (session.user as any).id },
      {
        $set: { [section]: validatedSectionData },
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
      },
      { new: true }
    );

    if (!updatedProfile) {
      return NextResponse.json(
        { error: 'Failed to update section' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Section updated successfully',
      data: updatedProfile
    });
  } catch (error: any) {
    console.error('Error updating section:', error);

    if (error.name === 'ZodError') {
      console.error('Zod validation errors:', error.errors);
      return NextResponse.json(
        {
          error: 'Validation failed',
          message: 'Please check your input data',
          details: Array.isArray(error.errors) ? error.errors.map((err: any) => ({
            field: err.path.join('.'),
            message: err.message,
            received: err.received
          })) : []
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Add this helper function for section-specific preprocessing
function preprocessSectionData(section: string, data: any, session: any) {
  const processed = { ...data };
  
  // Helper function to safely convert string to Date
  const convertToDate = (value: any): Date | undefined => {
    if (!value) return undefined;
    if (value instanceof Date) return value;
    if (typeof value === 'string') {
      const date = new Date(value);
      return isNaN(date.getTime()) ? undefined : date;
    }
    return undefined;
  };

  // Handle different sections
  switch(section) {
    case 'section1_basicProfile':
      if (processed.dateOfBirth) {
        processed.dateOfBirth = convertToDate(processed.dateOfBirth);
      }
      break;
      
    case 'section2_employment':
      if (processed.dateOfJoining) {
        processed.dateOfJoining = convertToDate(processed.dateOfJoining);
      }
      if (processed.dateOfJoiningDesignation) {
        processed.dateOfJoiningDesignation = convertToDate(processed.dateOfJoiningDesignation);
      }
      break;
      
    case 'section5_research':
      if (processed.patents) {
        processed.patents = processed.patents.map((patent: any) => ({
          ...patent,
          filingDate: convertToDate(patent.filingDate)
        }));
      }
      break;
      
    case 'section6_projects':
      if (processed.consultancyWork) {
        processed.consultancyWork = processed.consultancyWork.map((work: any) => ({
          ...work,
          completionDate: convertToDate(work.completionDate)
        }));
      }
      break;
      
    case 'section7_fdps':
      if (processed.attended) {
        processed.attended = processed.attended.map((fdp: any) => ({
          ...fdp,
          fromDate: convertToDate(fdp.fromDate),
          toDate: convertToDate(fdp.toDate)
        }));
      }
      if (processed.conducted) {
        processed.conducted = processed.conducted.map((fdp: any) => ({
          ...fdp,
          date: convertToDate(fdp.date)
        }));
      }
      break;
      
    case 'section8_responsibilities':
      if (processed.roles) {
        processed.roles = processed.roles.map((role: any) => ({
          ...role,
          fromDate: convertToDate(role.fromDate),
          toDate: convertToDate(role.toDate)
        }));
      }
      if (processed.committees) {
        processed.committees = processed.committees.map((committee: any) => ({
          ...committee,
          fromDate: convertToDate(committee.fromDate),
          toDate: convertToDate(committee.toDate)
        }));
      }
      break;
  }
  
  return processed;
}

// DELETE: Remove profile (optional, for completeness)
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    const existingProfile = await FacultyProfile.findOne({
      userId: (session.user as any).id
    });

    if (!existingProfile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    // Soft delete: Change status to Deactivated
    const deletedProfile = await FacultyProfile.findByIdAndUpdate(
      existingProfile._id,
      {
        status: 'Deactivated',
        $push: {
          auditLog: {
            action: 'Profile deactivated',
            performedBy: (session.user as any).id,
            performedByName: session.user.name || 'Teacher',
            performedByRole: 'teacher',
            timestamp: new Date(),
            changes: [{
              field: 'status',
              oldValue: existingProfile.status,
              newValue: 'Deactivated'
            }]
          }
        }
      },
      { new: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Profile deactivated successfully',
      data: deletedProfile
    });
  } catch (error: any) {
    console.error('Error deleting profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}