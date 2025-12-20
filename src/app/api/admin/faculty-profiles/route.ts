import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/app/lib/auth';
import { connectDB } from '@/app/lib/db/mongoose';
import FacultyProfile from '@/app/lib/db/models/FacultyProfile';
import { z } from 'zod';

// Validation schema for filters
const filterSchema = z.object({
  department: z.string().optional(),
  designation: z.string().optional(),
  status: z.string().optional(),
  employmentType: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  sortBy: z.string().default('facultyId'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

// Update your GET function to include proper grid view response
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const filters = filterSchema.parse(Object.fromEntries(searchParams));

    // Build query
    const query: any = {};

    // Apply filters
    if (filters.department) {
      query['section2_employment.department'] = filters.department;
    }

    if (filters.designation) {
      query['section2_employment.designation'] = filters.designation;
    }

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.employmentType) {
      query['section2_employment.employmentType'] = filters.employmentType;
    }

    // Apply search
    if (filters.search) {
      query.$or = [
        { facultyId: { $regex: filters.search, $options: 'i' } },
        { 'section1_basicProfile.fullName': { $regex: filters.search, $options: 'i' } },
        { 'section1_basicProfile.contactEmail': { $regex: filters.search, $options: 'i' } },
        { 'section2_employment.department': { $regex: filters.search, $options: 'i' } },
        { 'section2_employment.designation': { $regex: filters.search, $options: 'i' } },
        { 'section3_qualifications.ug.institution': { $regex: filters.search, $options: 'i' } },
        { 'section3_qualifications.pg.institution': { $regex: filters.search, $options: 'i' } },
      ];
    }

    // Calculate pagination
    const skip = (filters.page - 1) * filters.limit;

    // Build sort
    const sort: any = {};
    sort[filters.sortBy] = filters.sortOrder === 'asc' ? 1 : -1;

    // Execute query with population
    const [profiles, total] = await Promise.all([
      FacultyProfile.find(query)
        .populate('userId', 'email isApproved')
        .sort(sort)
        .skip(skip)
        .limit(filters.limit)
        .lean(),
      FacultyProfile.countDocuments(query),
    ]);

    // Transform profiles for grid view
    const transformedProfiles = profiles.map(profile => ({
      ...profile,
      profileCompletion: calculateProfileCompletion(profile)
    }));

    // Get aggregated statistics
    const stats = await FacultyProfile.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalPublications: { $sum: { $size: '$section5_research.publications' } },
          totalProjects: { $sum: { 
            $add: [
              { $size: { $ifNull: ['$section6_projects.sponsoredProjects', []] } },
              { $size: { $ifNull: ['$section6_projects.consultancyWork', []] } }
            ]
          }},
          avgTeachingExp: { $avg: '$section2_employment.experienceYears.teaching' },
          avgResearchExp: { $avg: '$section2_employment.experienceYears.research' },
          departments: { $push: '$section2_employment.department' }
        }
      }
    ]);

    // Process department counts
    const departmentStats = (stats[0]?.departments || []).reduce((acc: any, dept: string) => {
      if (dept) {
        acc[dept] = (acc[dept] || 0) + 1;
      }
      return acc;
    }, {});

    return NextResponse.json({
      success: true,
      data: transformedProfiles,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        pages: Math.ceil(total / filters.limit),
      },
      stats: {
        total,
        totalPublications: stats[0]?.totalPublications || 0,
        totalProjects: stats[0]?.totalProjects || 0,
        avgTeachingExp: stats[0]?.avgTeachingExp?.toFixed(1) || '0.0',
        avgResearchExp: stats[0]?.avgResearchExp?.toFixed(1) || '0.0',
        departmentStats,
      },
    });
  } catch (error) {
    console.error('Error fetching faculty profiles:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Add this helper function to your API file
function calculateProfileCompletion(profile: any): number {
  const sections = [
    profile.section1_basicProfile,
    profile.section2_employment,
    profile.section3_qualifications,
    profile.section5_research,
    profile.section6_projects
  ];
  
  const filledSections = sections.filter(section => 
    section && Object.keys(section).length > 0
  ).length;
  
  return Math.round((filledSections / sections.length) * 100);
}