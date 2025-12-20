import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/app/lib/auth';
import { connectDB } from '@/app/lib/db/mongoose';
import FacultyProfile from '@/app/lib/db/models/FacultyProfile';
import { Parser } from 'json2csv';
import { format as dateFnsFormat } from 'date-fns'; // Rename import

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const fields = searchParams.get('fields')?.split(',') || [];
    
    // FIX: Rename variable to avoid shadowing date-fns format function
    const exportFormat = searchParams.get('format') || 'csv';

    // Build query based on filters
    const query: any = {};
    
    ['department', 'designation', 'status', 'employmentType'].forEach(field => {
      const value = searchParams.get(field);
      if (value && value !== 'All Departments' && value !== 'All Designations' && 
          value !== 'All Statuses' && value !== 'All Types') {
        if (field === 'department' || field === 'designation' || field === 'employmentType') {
          query[`section2_employment.${field}`] = value;
        } else {
          query[field] = value;
        }
      }
    });

    const search = searchParams.get('search');
    if (search) {
      query.$or = [
        { facultyId: { $regex: search, $options: 'i' } },
        { 'section1_basicProfile.fullName': { $regex: search, $options: 'i' } },
      ];
    }

    // Fetch profiles
    const profiles = await FacultyProfile.find(query)
      .populate('userId', 'email')
      .lean();

    if (!profiles || profiles.length === 0) {
      return NextResponse.json(
        { error: 'No data found matching the filters' }, 
        { status: 404 }
      );
    }

    // Transform data based on selected fields
    const transformedData = profiles.map(profile => {
      // Add null checks for date fields
      const doj = profile.section2_employment?.dateOfJoining 
        ? dateFnsFormat(new Date(profile.section2_employment.dateOfJoining), 'yyyy-MM-dd') 
        : 'N/A';
      
      const createdDate = profile.createdAt 
        ? dateFnsFormat(new Date(profile.createdAt), 'yyyy-MM-dd HH:mm:ss') 
        : 'N/A';

      const data: any = {
        facultyId: profile.facultyId || 'N/A',
        fullName: profile.section1_basicProfile && profile.section1_basicProfile.fullName ? profile.section1_basicProfile.fullName : 'N/A',
        email: profile.section1_basicProfile?.contactEmail || 'N/A',
        department: profile.section2_employment?.department || 'N/A',
        designation: profile.section2_employment?.designation || 'N/A',
        status: profile.status || 'N/A',
        dateOfJoining: doj,
        totalPublications: profile.section5_research?.publications?.length || 0,
        totalProjects: (profile.section6_projects?.sponsoredProjects?.length || 0) + 
                      (profile.section6_projects?.consultancyWork?.length || 0),
        teachingExperience: profile.section2_employment?.experienceYears?.teaching || 0,
        researchExperience: profile.section2_employment?.experienceYears?.research || 0,
        phdStatus: profile.section3_qualifications?.phd?.status || 'N/A',
        createdAt: createdDate,
      };

      // Add additional fields if specified
      if (fields.includes('contact')) {
        data.mobile = profile.section1_basicProfile?.contactMobile || 'N/A';
        data.address = profile.section1_basicProfile?.address || 'N/A';
      }

      if (fields.includes('qualifications')) {
        data.ugDegree = profile.section3_qualifications?.ug?.degree || 'N/A';
        data.pgDegree = profile.section3_qualifications?.pg?.degree || 'N/A';
      }

      if (fields.includes('publications')) {
        data.scopusPublications = profile.section5_research?.publications
          ?.filter(p => p.indexing === 'Scopus').length || 0;
        data.ugcPublications = profile.section5_research?.publications
          ?.filter(p => p.indexing === 'UGC').length || 0;
      }

      return data;
    });

    if (exportFormat === 'json') {
      return NextResponse.json(transformedData);
    }

    // Generate CSV
    const fieldsToExport = Object.keys(transformedData[0] || {});
    const parser = new Parser({ fields: fieldsToExport });
    const csv = parser.parse(transformedData);

    // Set proper headers for file download
    const headers = new Headers();
    headers.set('Content-Type', 'text/csv; charset=utf-8');
    headers.set('Content-Disposition', 
      `attachment; filename="faculty-profiles-${dateFnsFormat(new Date(), 'yyyy-MM-dd-HHmmss')}.csv"`);

    return new NextResponse(csv, { 
      headers,
      status: 200
    });
  } catch (error) {
    console.error('Error exporting faculty profiles:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}