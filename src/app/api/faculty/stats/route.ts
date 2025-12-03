import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { connectDB } from '@/app/lib/db/mongoose';
import FacultyProfile from '@/app/lib/db/models/FacultyProfile';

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

    // Get statistics
    const stats = await FacultyProfile.aggregate([
      {
        $facet: {
          // Count by status
          statusCount: [
            { $group: { _id: '$status', count: { $sum: 1 } } }
          ],
          // Count by department
          departmentCount: [
            { $group: { _id: '$section2_employment.department', count: { $sum: 1 } } }
          ],
          // Count by designation
          designationCount: [
            { $group: { _id: '$section2_employment.designation', count: { $sum: 1 } } }
          ],
          // Average experience
          avgExperience: [
            {
              $group: {
                _id: null,
                avgTeaching: { $avg: '$section2_employment.experienceYears.teaching' },
                avgResearch: { $avg: '$section2_employment.experienceYears.research' },
                avgIndustry: { $avg: '$section2_employment.experienceYears.industry' }
              }
            }
          ],
          // Publications count
          publicationsCount: [
            { $unwind: { path: '$section5_research.publications', preserveNullAndEmptyArrays: true } },
            { $group: { _id: null, count: { $sum: 1 } } }
          ]
        }
      }
    ]);

    return NextResponse.json({
      success: true,
      data: stats[0]
    });
  } catch (error) {
    console.error('Error fetching faculty stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}