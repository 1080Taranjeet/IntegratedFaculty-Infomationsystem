import * as dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import { connectDB, disconnectDB } from '../mongoose';
import User from '../models/User';
import FacultyProfile from '../models/FacultyProfile';
import { completeFacultyProfileSchema } from '../schemas/faculty-profile.schema';
import bcrypt from 'bcryptjs';

async function testFacultyProfile() {
  console.log('🧪 Testing Faculty Profile Model...\n');

  try {
    await connectDB();

    // Setup: Create test user
    console.log('Setup: Creating test user');
    const testUser = await User.create({
      email: 'faculty-test@example.com',
      password: await bcrypt.hash('Test123!', 12),
      role: 'teacher',
      isApproved: true
    });
    console.log(`  ✅ Test user created: ${testUser._id}\n`);

    // Test 1: Validate complete profile with Zod
    console.log('Test 1: Complete Profile Zod Validation');
    const fullProfileData = {
      userId: testUser._id.toString(),
      facultyId: 'CSE-FAC-001',
      section1_basicProfile: {
        fullName: 'Dr. Jane Smith',
        gender: 'Female' as const,
        dateOfBirth: new Date('1985-06-15'),
        contactMobile: '9876543210',
        contactEmail: 'jane@example.com',
        address: '123 Main Street, City, State - 123456'
      },
      section2_employment: {
        designation: 'Assistant Professor' as const,
        department: 'CSE' as const,
        dateOfJoining: new Date('2020-07-01'),
        dateOfJoiningDesignation: new Date('2020-07-01'),
        experienceYears: {
          teaching: 4,
          research: 2,
          industry: 3
        },
        employmentType: 'Permanent' as const
      },
      section3_qualifications: {
        ug: {
          degree: 'B.Tech',
          specialization: 'Computer Science',
          institution: 'ABC University',
          year: 2007
        },
        pg: {
          degree: 'M.Tech',
          specialization: 'Software Engineering',
          institution: 'XYZ Institute',
          year: 2010
        },
        phd: {
          thesisTitle: 'Advanced Machine Learning Techniques',
          university: 'DEF University',
          yearOfAward: 2015,
          status: 'Awarded' as const
        },
        certifications: [{
          courseName: 'Deep Learning Specialization',
          platform: 'Coursera',
          year: 2020,
          certificateUrl: 'https://example.com/cert'
        }]
      },
      section4_teaching: {
        coursesTaught: [{
          academicYear: '2023-24',
          semester: 'Odd' as const,
          subjectName: 'Data Structures',
          courseCode: 'CS201',
          hoursPerWeek: 4,
          type: 'Theory' as const
        }],
        studentFeedbackScore: 4.5
      },
      section5_research: {
        publications: [{
          type: 'Journal' as const,
          title: 'A Novel Approach to Machine Learning',
          authors: 'Jane Smith, John Doe',
          journalConference: 'IEEE Transactions on AI',
          indexing: 'Scopus' as const,
          year: 2022,
          doi: '10.1109/example'
        }],
        books: [],
        patents: [],
        researchGuidance: {
          phdSupervised: 2,
          pgSupervised: 5,
          ugSupervised: 10
        },
        citationMetrics: {
          hIndex: 8,
          i10Index: 5,
          totalCitations: 120
        }
      },
      section6_projects: {
        sponsoredProjects: [{
          title: 'AI for Healthcare',
          fundingAgency: 'DST',
          amountInLakhs: 15,
          duration: '3 years',
          role: 'Principal Investigator' as const,
          status: 'Ongoing' as const
        }],
        consultancyWork: []
      },
      section7_fdps: {
        attended: [{
          programName: 'Machine Learning Workshop',
          type: 'Workshop' as const,
          organizingBody: 'IIT Delhi',
          durationDays: 5,
          fromDate: new Date('2023-01-10'),
          toDate: new Date('2023-01-14')
        }],
        conducted: []
      },
      section8_responsibilities: {
        roles: [{
          roleName: 'Class Coordinator',
          fromDate: new Date('2022-07-01')
        }],
        committees: []
      },
      section9_awards: [{
        awardName: 'Best Teacher Award',
        awardingBody: 'ABC University',
        category: 'Teaching' as const,
        year: 2022,
        description: 'For excellence in teaching'
      }],
      section10_memberships: [{
        organizationName: 'IEEE',
        membershipId: 'IEEE12345',
        membershipType: 'Annual' as const,
        yearJoined: 2015
      }],
      section11_reports: {
        includeInFacultyList: true,
        includeInQualificationMatrix: true,
        includeInExperienceMatrix: true
      },
      status: 'Draft' as const
    };

    const validated = completeFacultyProfileSchema.parse(fullProfileData);
    console.log('  ✅ Complete profile validated successfully\n');

    // Test 2: Create Faculty Profile
    console.log('Test 2: Create Faculty Profile');
    const profile = await FacultyProfile.create(validated);
    console.log(`  ✅ Profile created: ${profile._id}`);
    console.log(`  ✅ Faculty ID: ${profile.facultyId}`);
    console.log(`  ✅ Status: ${profile.status}\n`);

    // Test 3: Find by Faculty ID
    console.log('Test 3: Find Profile by Faculty ID');
    const foundProfile = await FacultyProfile.findOne({ facultyId: 'CSE-FAC-001' });
    console.log(`  ✅ Found: ${foundProfile?.section1_basicProfile.fullName}`);
    console.log(`  ✅ Department: ${foundProfile?.section2_employment.department}\n`);

    // Test 4: Query by Department
    console.log('Test 4: Query by Department');
    const cseProfiles = await FacultyProfile.find({
      'section2_employment.department': 'CSE'
    });
    console.log(`  ✅ Found ${cseProfiles.length} CSE profile(s)\n`);

    // Test 5: Update with Audit Log
    console.log('Test 5: Update with Audit Log');
    await FacultyProfile.updateOne(
      { _id: profile._id },
      {
        status: 'Submitted',
        $push: {
          auditLog: {
            action: 'Status changed to Submitted',
            performedBy: testUser._id,
            performedByName: 'Jane Smith',
            performedByRole: 'teacher',
            timestamp: new Date(),
            changes: [{
              field: 'status',
              oldValue: 'Draft',
              newValue: 'Submitted'
            }]
          }
        }
      }
    );
    const updatedProfile = await FacultyProfile.findById(profile._id);
    console.log(`  ✅ Status updated: ${updatedProfile?.status}`);
    console.log(`  ✅ Audit log entries: ${updatedProfile?.auditLog.length}\n`);

    // Test 6: Text Search (skip if index not ready)
    console.log('Test 6: Text Search by Name');
    try {
      const searchResults = await FacultyProfile.find({
        $text: { $search: 'Jane Smith' }
      });
      console.log(`  ✅ Found ${searchResults.length} profile(s) matching "Jane Smith"\n`);
    } catch (error: any) {
      if (error.code === 27) {
        console.log('  ⚠️  Text index not ready, skipping text search test\n');
      } else {
        throw error;
      }
    }

    // Test 7: Populate User
    console.log('Test 7: Populate User Reference');
    const populatedProfile = await FacultyProfile.findById(profile._id).populate('userId');
    const userEmail = (populatedProfile?.userId as any)?.email;
    console.log(`  ✅ Populated: ${userEmail}\n`);

    // Test 8: Aggregate Stats
    console.log('Test 8: Department Statistics');
    const stats = await FacultyProfile.aggregate([
      {
        $group: {
          _id: '$section2_employment.department',
          avgTeachingExp: { $avg: '$section2_employment.experienceYears.teaching' },
          totalFaculty: { $sum: 1 }
        }
      }
    ]);
    console.log('  ✅ Department-wise stats:');
    stats.forEach(stat => {
      console.log(`     ${stat._id}: ${stat.totalFaculty} faculty, Avg Teaching Exp: ${stat.avgTeachingExp.toFixed(1)} years`);
    });
    console.log();

    // Cleanup
    console.log('Cleaning up test data...');
    await FacultyProfile.deleteOne({ _id: profile._id });
    await User.deleteOne({ _id: testUser._id });
    console.log('  ✅ Test data deleted\n');

    await disconnectDB();
    console.log('🎉 All Faculty Profile tests passed!');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Test failed:', error);
    await disconnectDB();
    process.exit(1);
  }
}

testFacultyProfile();