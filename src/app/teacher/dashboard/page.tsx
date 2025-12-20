'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  LucideUser,
  LucideBriefcase,
  LucideGraduationCap,
  LucideFileText,
  LucideTrendingUp,
  LucideEdit,
  LucideCalendar,
  LucideMapPin,
  LucidePhone,
  LucideMail,
  LucideBookOpen,
  LucideAward,
  LucideUsers,
  LucideFolder,
  LucideBookmark,
  LucideCheckCircle2,
  LucideClock,
  LucidePlus,
  LucideLoader2,
  LucideDownload,
  LucideFileDown,
  LucidePrinter,
  LucideBarChart3,
  LucideBook,
  LucideBuilding,
  LucideTarget,
  LucideCalendarDays,
  LucideStar,
  LucideGlobe,
  LucideBriefcaseMedical,
  LucideRocket,
  LucideShieldCheck,
  LucideClipboardList,
  LucideActivity,
  LucideLightbulb,
  LucideMegaphone,
  LucideNetwork,
  LucideFileCheck,
  LucideUserCheck,
  LucideBookText,
  LucideCast,
  LucideMic,
  LucideTrophy,
  LucideGem,
  LucideBadgeCheck,
  LucideGraduationCap as GradCap,
  LucideBrain,
  LucideCode,
  LucideDatabase,
  LucideCog,
  LucideHeartHandshake,
  LucideScale,
  LucideHome,
  LucideSchool,
  LucideWorkflow,
  LucideZap,
  LucideSparkles,
  LucideTrendingUp as Trending,
  LucideChevronRight
} from 'lucide-react';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

interface TeacherProfile {
  _id: string;
  userId: string;
  facultyId: string;
  section1_basicProfile: {
    fullName: string;
    gender: string;
    dateOfBirth: string;
    contactMobile: string;
    contactEmail: string;
    address: string;
    photographUrl?: string;
  };
  section2_employment: {
    designation: string;
    department: string;
    dateOfJoining: string;
    dateOfJoiningDesignation: string;
    experienceYears: {
      teaching: number;
      research: number;
      industry: number;
    };
    employmentType: string;
  };
  section3_qualifications: {
    ug: {
      degree: string;
      specialization: string;
      institution: string;
      year: number;
    };
    pg: {
      degree: string;
      specialization: string;
      institution: string;
      year: number;
    };
    phd?: {
      thesisTitle: string;
      university: string;
      status: string;
      yearOfAward?: number;
    };
    certifications: Array<any>;
  };
  section4_teaching: {
    coursesTaught: Array<any>;
    studentFeedbackScore?: number;
  };
  section5_research: {
    publications: Array<any>;
    books: Array<any>;
    patents: Array<any>;
    researchGuidance: {
      phdSupervised: number;
      pgSupervised: number;
      ugSupervised: number;
    };
    citationMetrics: any;
  };
  section6_projects: {
    sponsoredProjects: Array<any>;
    consultancyWork: Array<any>;
  };
  section7_fdps: {
    attended: Array<any>;
    conducted: Array<any>;
  };
  section8_responsibilities: {
    roles: Array<any>;
    committees: Array<any>;
  };
  section9_awards: Array<any>;
  section10_memberships: Array<any>;
  section11_reports: {
    includeInFacultyList: boolean;
    includeInQualificationMatrix: boolean;
    includeInExperienceMatrix: boolean;
  };
  status: 'Draft' | 'Submitted' | 'Approved' | 'Deactivated';
  auditLog?: Array<any>;
  createdAt: string;
  updatedAt: string;
}

// Helper function to generate valid faculty ID
function generateValidFacultyId() {
  const random = Math.floor(Math.random() * 900) + 100;
  return `GEN-FAC-${random}`;
}

// Get a default department based on email or random
function getDefaultDepartment(email: string): string {
  const departments = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];
  if (email.includes('cse') || email.includes('computer')) return 'CSE';
  if (email.includes('it') || email.includes('information')) return 'IT';
  if (email.includes('ece') || email.includes('electronics')) return 'ECE';
  if (email.includes('eee') || email.includes('electrical')) return 'EEE';
  if (email.includes('mech') || email.includes('mechanical')) return 'MECH';
  if (email.includes('civil')) return 'CIVIL';
  return 'CSE';
}

// Format date for API (ISO string)
function formatDateForAPI(date: Date): string {
  return date.toISOString();
}

// Calculate profile completion percentage
const calculateProfileCompletion = (profile: TeacherProfile | null): number => {
  if (!profile) return 0;

  const sections = [
    { name: 'basic', weight: 15 },
    { name: 'employment', weight: 15 },
    { name: 'qualifications', weight: 15 },
    { name: 'teaching', weight: 10 },
    { name: 'research', weight: 10 },
    { name: 'projects', weight: 10 },
    { name: 'fdps', weight: 5 },
    { name: 'responsibilities', weight: 5 },
    { name: 'awards', weight: 5 },
    { name: 'memberships', weight: 5 },
    { name: 'reports', weight: 5 },
  ];

  let totalScore = 0;

  // Check each section
  sections.forEach(section => {
    let sectionComplete = false;

    switch (section.name) {
      case 'basic':
        const basic = profile.section1_basicProfile;
        sectionComplete = !!(basic.fullName && basic.gender && basic.dateOfBirth &&
          basic.contactMobile && basic.contactEmail && basic.address);
        break;
      case 'employment':
        const emp = profile.section2_employment;
        sectionComplete = !!(emp.designation && emp.department && emp.dateOfJoining &&
          emp.dateOfJoiningDesignation && emp.employmentType);
        break;
      case 'qualifications':
        const qual = profile.section3_qualifications;
        sectionComplete = !!(qual.ug.degree && qual.ug.institution && qual.ug.year &&
          qual.pg.degree && qual.pg.institution && qual.pg.year);
        break;
      case 'teaching':
        sectionComplete = !!(profile.section4_teaching.coursesTaught?.length > 0);
        break;
      case 'research':
        sectionComplete = !!(profile.section5_research.publications?.length > 0 ||
          profile.section5_research.researchGuidance.phdSupervised > 0);
        break;
      case 'projects':
        sectionComplete = !!(profile.section6_projects?.sponsoredProjects?.length > 0 ||
          profile.section6_projects?.consultancyWork?.length > 0);
        break;
      case 'fdps':
        sectionComplete = !!(profile.section7_fdps?.attended?.length > 0 ||
          profile.section7_fdps?.conducted?.length > 0);
        break;
      case 'responsibilities':
        sectionComplete = !!(profile.section8_responsibilities?.roles?.length > 0 ||
          profile.section8_responsibilities?.committees?.length > 0);
        break;
      case 'awards':
        sectionComplete = !!(profile.section9_awards?.length > 0);
        break;
      case 'memberships':
        sectionComplete = !!(profile.section10_memberships?.length > 0);
        break;
      case 'reports':
        sectionComplete = true; // Reports section is always considered complete
        break;
    }

    if (sectionComplete) {
      totalScore += section.weight;
    }
  });

  return totalScore;
};

export default function TeacherDashboardPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();

  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [creatingProfile, setCreatingProfile] = useState(false);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [activeSection, setActiveSection] = useState('overview');
  const pdfContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sessionStatus === 'unauthenticated') {
      router.push('/auth/login');
    } else if (sessionStatus === 'authenticated') {
      fetchProfile();
    }
  }, [sessionStatus, router]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/teacher/profile');

      if (response.status === 404 || !response.ok) {
        setProfile(null);
        return;
      }

      const data = await response.json();
      setProfile(data.data);
      setProfileCompletion(calculateProfileCompletion(data.data));
    } catch (error) {
      console.error('Error fetching profile:', error);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const createSkeletonProfile = async () => {
    if (!session?.user) return;

    try {
      setCreatingProfile(true);
      const userEmail = session.user.email || '';
      const userName = session.user.name || 'New Teacher';
      const department = getDefaultDepartment(userEmail);
      const currentYear = new Date().getFullYear();
      const tenYearsAgo = currentYear - 10;

      const skeletonData = {
        userId: (session.user as any).id,
        facultyId: generateValidFacultyId(),
        section1_basicProfile: {
          fullName: userName,
          gender: 'Other',
          dateOfBirth: formatDateForAPI(new Date(`${tenYearsAgo - 20}-01-01`)),
          contactMobile: '9999999999',
          contactEmail: userEmail,
          address: '123 Faculty Quarters, University Campus, City - 560001, State, India',
          photographUrl: 'https://tse1.mm.bing.net/th/id/OIP.53tpipDfpRLX8XWq8Z-egQHaHZ?pid=Api&P=0&h=220'
        },
        section2_employment: {
          designation: 'Assistant Professor',
          department: department,
          dateOfJoining: formatDateForAPI(new Date(`${tenYearsAgo}-06-01`)),
          dateOfJoiningDesignation: formatDateForAPI(new Date(`${tenYearsAgo}-06-01`)),
          experienceYears: {
            teaching: 5,
            research: 3,
            industry: 2
          },
          employmentType: 'Permanent'
        },
        section3_qualifications: {
          ug: {
            degree: 'Bachelor of Technology',
            specialization: 'Computer Science and Engineering',
            institution: 'Indian Institute of Technology, Delhi',
            year: tenYearsAgo + 4
          },
          pg: {
            degree: 'Master of Technology',
            specialization: 'Data Science and Machine Learning',
            institution: 'Indian Institute of Science, Bangalore',
            year: tenYearsAgo + 2
          },
          phd: {
            thesisTitle: 'Deep Learning Approaches for Natural Language Processing in Low-Resource Languages',
            university: 'National Institute of Technology, Karnataka',
            yearOfAward: tenYearsAgo,
            status: 'Awarded'
          },
          certifications: [
            {
              courseName: 'Advanced Machine Learning Specialization',
              platform: 'Coursera',
              year: 2022,
              certificateUrl: 'https://coursera.org/certificate/ML12345'
            },
            {
              courseName: 'AWS Certified Solutions Architect',
              platform: 'Amazon Web Services',
              year: 2021,
              certificateUrl: 'https://aws.amazon.com/certification'
            }
          ]
        },
        section4_teaching: {
          coursesTaught: [
            {
              academicYear: '2023-24',
              semester: 'Odd',
              subjectName: 'Data Structures and Algorithms',
              courseCode: 'CS201',
              hoursPerWeek: 4,
              type: 'Theory'
            },
            {
              academicYear: '2023-24',
              semester: 'Odd',
              subjectName: 'Programming Lab',
              courseCode: 'CS202',
              hoursPerWeek: 3,
              type: 'Lab'
            },
            {
              academicYear: '2022-23',
              semester: 'Even',
              subjectName: 'Machine Learning',
              courseCode: 'CS301',
              hoursPerWeek: 4,
              type: 'Theory'
            }
          ],
          studentFeedbackScore: 4.2
        },
        section5_research: {
          publications: [
            {
              type: 'Journal',
              title: 'A Novel Approach for Sentiment Analysis in Regional Languages',
              authors: 'Dr. Faculty Name, Prof. Co-author',
              journalConference: 'IEEE Transactions on Affective Computing',
              indexing: 'SCI',
              year: 2023,
              doi: '10.1109/TAFFC.2023.1234567',
              url: 'https://ieeexplore.ieee.org/document/1234567'
            },
            {
              type: 'Conference',
              title: 'Deep Learning for Agricultural Yield Prediction',
              authors: 'Dr. Faculty Name, Dr. Researcher',
              journalConference: 'International Conference on Artificial Intelligence 2023',
              indexing: 'Scopus',
              year: 2023,
              url: 'https://icai2023.org/proceedings/paper45'
            }
          ],
          books: [
            {
              title: 'Introduction to Machine Learning with Python',
              authors: 'Dr. Faculty Name, Dr. Co-author',
              publisher: 'Springer Nature',
              isbn: '978-3-16-148410-0',
              year: 2022
            }
          ],
          patents: [
            {
              title: 'System and Method for Automated Language Translation using Neural Networks',
              inventors: 'Dr. Faculty Name, Mr. Student',
              patentNumber: 'IN345678',
              status: 'Granted',
              filingDate: formatDateForAPI(new Date('2021-05-15'))
            }
          ],
          researchGuidance: {
            phdSupervised: 2,
            pgSupervised: 5,
            ugSupervised: 15
          },
          citationMetrics: {
            hIndex: 12,
            i10Index: 18,
            totalCitations: 345,
            googleScholarUrl: 'https://scholar.google.com/citations?user=faculty123'
          }
        },
        section6_projects: {
          sponsoredProjects: [
            {
              title: 'AI-based Healthcare Diagnostics for Rural India',
              fundingAgency: 'Department of Science and Technology, Govt. of India',
              amountInLakhs: 50.5,
              duration: '2022-2025',
              role: 'Principal Investigator',
              status: 'Ongoing'
            },
            {
              title: 'Smart Irrigation System using IoT',
              fundingAgency: 'ICAR',
              amountInLakhs: 25.0,
              duration: '2020-2022',
              role: 'Co-Investigator',
              status: 'Completed'
            }
          ],
          consultancyWork: [
            {
              title: 'ERP System Development for XYZ Corporation',
              client: 'XYZ Corporation Ltd.',
              amountInLakhs: 15.0,
              duration: '6 months',
              completionDate: formatDateForAPI(new Date('2023-03-31'))
            }
          ]
        },
        section7_fdps: {
          attended: [
            {
              programName: 'Advanced Pedagogical Techniques in Engineering Education',
              type: 'FDP',
              organizingBody: 'AICTE',
              durationDays: 5,
              fromDate: formatDateForAPI(new Date('2023-06-10')),
              toDate: formatDateForAPI(new Date('2023-06-15'))
            },
            {
              programName: 'Research Methodology and Paper Writing',
              type: 'Workshop',
              organizingBody: 'IEEE',
              durationDays: 3,
              fromDate: formatDateForAPI(new Date('2022-11-05')),
              toDate: formatDateForAPI(new Date('2022-11-07'))
            }
          ],
          conducted: [
            {
              programName: 'Introduction to Python Programming',
              type: 'Workshop',
              role: 'Coordinator',
              organizingBody: 'Department of CSE',
              date: formatDateForAPI(new Date('2023-08-20')),
              participantsCount: 45
            }
          ]
        },
        section8_responsibilities: {
          roles: [
            {
              roleName: 'Department Placement Coordinator',
              fromDate: formatDateForAPI(new Date('2021-07-01')),
              toDate: formatDateForAPI(new Date('2023-06-30'))
            },
            {
              roleName: 'NSS Program Officer',
              fromDate: formatDateForAPI(new Date('2022-01-01'))
            }
          ],
          committees: [
            {
              committeeName: 'Academic Council',
              position: 'Member',
              fromDate: formatDateForAPI(new Date('2020-08-01')),
              toDate: formatDateForAPI(new Date('2023-07-31'))
            },
            {
              committeeName: 'Anti-Ragging Committee',
              position: 'Chairperson',
              fromDate: formatDateForAPI(new Date('2021-06-01'))
            }
          ]
        },
        section9_awards: [
          {
            awardName: 'Best Teacher Award',
            awardingBody: 'University',
            category: 'Teaching',
            year: 2022,
            description: 'Awarded for excellence in teaching and student mentoring'
          },
          {
            awardName: 'Young Researcher Award',
            awardingBody: 'Computer Society of India',
            category: 'Research',
            year: 2021,
            description: 'For outstanding contribution to AI research'
          }
        ],
        section10_memberships: [
          {
            organizationName: 'Computer Society of India',
            membershipId: 'CSI-12345',
            membershipType: 'Annual',
            yearJoined: 2018,
            validTill: 2024
          },
          {
            organizationName: 'IEEE',
            membershipId: 'IEEE-98765',
            membershipType: 'Lifetime',
            yearJoined: 2019
          }
        ],
        section11_reports: {
          includeInFacultyList: true,
          includeInQualificationMatrix: true,
          includeInExperienceMatrix: true
        },
        status: 'Draft'
      };

      const response = await fetch('/api/teacher/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(skeletonData)
      });

      const result = await response.json();

      if (response.ok) {
        toast.success('Profile created successfully!');
        await fetchProfile();
      } else {
        console.error('API Error:', result);
        toast.error(result.message || result.error || 'Failed to create profile');
      }
    } catch (error: any) {
      console.error('Error creating profile:', error);
      toast.error(error.message || 'Failed to create profile');
    } finally {
      setCreatingProfile(false);
    }
  };

  const handleSubmitProfile = async (status: 'Draft' | 'Submitted') => {
    if (!profile) return;

    try {
      const response = await fetch('/api/teacher/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        toast.success(`Profile ${status.toLowerCase()} successfully`);
        fetchProfile();
      }
    } catch (error) {
      toast.error('Failed to update profile status');
    }
  };

  const handleGeneratePDF = () => {
    // You can add logic here before navigation
    // For example: analytics tracking, validation, etc.

    // Navigate to the separate PDF page
    router.push('/teacher/profile/pdf');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'bg-green-500/10 text-green-600 border-green-200';
      case 'Submitted': return 'bg-yellow-500/10 text-yellow-600 border-yellow-200';
      case 'Draft': return 'bg-blue-500/10 text-blue-600 border-blue-200';
      default: return 'bg-gray-500/10 text-gray-600 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Approved': return <LucideBadgeCheck className="w-4 h-4" />;
      case 'Submitted': return <LucideFileCheck className="w-4 h-4" />;
      case 'Draft': return <LucideEdit className="w-4 h-4" />;
      default: return <LucideClock className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-96">
            <div className="text-center space-y-4">
              <div className="animate-spin rounded-full h-16 w-16 border-[3px] border-primary-500 border-t-transparent mx-auto"></div>
              <div className="space-y-2">
                <p className="text-lg font-medium text-gray-900">Loading your faculty profile</p>
                <p className="text-sm text-gray-500">Fetching your academic information...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-bg-primary p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12 md:py-16">
            <div className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 rounded-2xl flex items-center justify-center shadow-xl">
              <LucideUser className="w-16 h-16 text-white" />
            </div>

            <h1 className="text-4xl font-bold text-gray-900 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-800">
              Welcome to Faculty Portal
            </h1>

            <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Create your comprehensive faculty profile to showcase your academic achievements,
              research contributions, and professional journey.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <button
                onClick={createSkeletonProfile}
                disabled={creatingProfile}
                className="group relative px-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-center gap-3">
                  {creatingProfile ? (
                    <>
                      <LucideLoader2 className="w-5 h-5 animate-spin" />
                      <span>Creating Profile...</span>
                    </>
                  ) : (
                    <>
                      <LucidePlus className="w-5 h-5" />
                      <span>Create Your Faculty Profile</span>
                    </>
                  )}
                </div>
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-4">
                  <LucideBriefcase className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Academic Portfolio</h3>
                <p className="text-gray-600 text-sm">
                  Showcase your qualifications, publications, and research contributions
                </p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center mb-4">
                  <LucideBookOpen className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Teaching Excellence</h3>
                <p className="text-gray-600 text-sm">
                  Document courses taught, student feedback, and teaching innovations
                </p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mb-4">
                  <LucideTrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Professional Growth</h3>
                <p className="text-gray-600 text-sm">
                  Track FDPs, conferences, workshops, and professional development
                </p>
              </div>
            </div>

            <div className="text-sm text-gray-500">
              Note: The initial profile contains placeholder data that you should update with your actual information.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Helper function to render section content
  const renderSectionContent = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Contact Information */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <LucideUser className="w-5 h-5 text-primary-600" />
                  Contact Information
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <LucidePhone className="w-5 h-5 text-primary-600" />
                    <div>
                      <p className="text-sm text-gray-500">Mobile</p>
                      <p className="font-medium">{profile.section1_basicProfile.contactMobile}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <LucideMail className="w-5 h-5 text-primary-600" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium">{profile.section1_basicProfile.contactEmail}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <LucideMapPin className="w-5 h-5 text-primary-600" />
                    <div>
                      <p className="text-sm text-gray-500">Address</p>
                      <p className="font-medium">{profile.section1_basicProfile.address}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Highest Qualification */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <LucideGraduationCap className="w-5 h-5 text-primary-600" />
                  Highest Qualification
                </h3>
                {profile.section3_qualifications.phd ? (
                  <div className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-purple-500 text-white rounded-lg flex items-center justify-center">
                        <span className="font-bold">PhD</span>
                      </div>
                      <div>
                        <p className="font-bold text-lg">Doctor of Philosophy</p>
                        <p className="text-sm text-gray-600">{profile.section3_qualifications.phd.university}</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 line-clamp-2">{profile.section3_qualifications.phd.thesisTitle}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="px-2 py-1 bg-purple-500/10 text-purple-700 text-xs rounded">
                        Status: {profile.section3_qualifications.phd.status}
                      </span>
                      {profile.section3_qualifications.phd.yearOfAward && (
                        <span className="px-2 py-1 bg-gray-500/10 text-gray-700 text-xs rounded">
                          Year: {profile.section3_qualifications.phd.yearOfAward}
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-500 text-white rounded-lg flex items-center justify-center">
                        <span className="font-bold">PG</span>
                      </div>
                      <div>
                        <p className="font-bold">{profile.section3_qualifications.pg.degree}</p>
                        <p className="text-sm text-gray-600">{profile.section3_qualifications.pg.institution}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Activities */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <LucideActivity className="w-5 h-5 text-primary-600" />
                Recent Activities
              </h3>
              <div className="space-y-4">
                {profile.section5_research.publications?.slice(0, 3).map((pub: any, index: number) => (
                  <div key={index} className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <LucideFileText className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{pub.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{pub.journalConference} • {pub.year}</p>
                    </div>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${pub.type === 'Journal' ? 'bg-blue-100 text-blue-800' :
                      pub.type === 'Conference' ? 'bg-green-100 text-green-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                      {pub.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'basic':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Profile Image */}
              <div className="flex flex-col items-center md:items-start">
                <div className="relative mb-4">
                  <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-white shadow-xl bg-gradient-to-br from-primary-500 to-primary-600">
                    {profile.section1_basicProfile.photographUrl ? (
                      <img
                        src={profile.section1_basicProfile.photographUrl}
                        alt={profile.section1_basicProfile.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <LucideUser className="w-20 h-20 text-white opacity-80" />
                      </div>
                    )}
                  </div>
                  <div className={`absolute -bottom-2 left-1/2 transform -translate-x-1/2 px-4 py-1 rounded-full text-sm font-medium shadow-lg ${getStatusColor(profile.status)} flex items-center gap-2`}>
                    {getStatusIcon(profile.status)}
                    {profile.status}
                  </div>
                </div>

                <div className="text-center md:text-left">
                  <p className="text-sm font-medium text-gray-900">Profile Photo</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {profile.section1_basicProfile.photographUrl
                      ? "Professional photograph"
                      : "No photo uploaded"
                    }
                  </p>
                </div>
              </div>

              {/* Personal Information */}
              <div className="md:col-span-2 space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name
                      </label>
                      <div className="p-3 bg-gray-50 rounded-lg border-l-4 border-primary-500">
                        <p className="font-medium text-gray-900">
                          {profile.section1_basicProfile.fullName}
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Gender
                      </label>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-900">{profile.section1_basicProfile.gender}</p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date of Birth
                      </label>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-900">
                          {new Date(profile.section1_basicProfile.dateOfBirth).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contact Information
                      </label>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <LucidePhone className="w-5 h-5 text-primary-600" />
                          <span className="font-medium">{profile.section1_basicProfile.contactMobile}</span>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <LucideMail className="w-5 h-5 text-primary-600" />
                          <span className="font-medium">{profile.section1_basicProfile.contactEmail}</span>
                        </div>
                        <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                          <LucideMapPin className="w-5 h-5 text-primary-600 mt-1" />
                          <span className="font-medium flex-1">{profile.section1_basicProfile.address}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'employment':
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Designation
                  </label>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">{profile.section2_employment.designation}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">{profile.section2_employment.department}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date of Joining
                  </label>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-gray-900">
                      {new Date(profile.section2_employment.dateOfJoining).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Employment Type
                  </label>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-gray-900">{profile.section2_employment.employmentType}</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Experience (Years)
                </label>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl">
                    <div className="text-3xl font-bold mb-1">
                      {profile.section2_employment.experienceYears?.teaching || 0}
                    </div>
                    <div className="text-sm opacity-90">Teaching</div>
                  </div>
                  <div className="text-center p-6 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl">
                    <div className="text-3xl font-bold mb-1">
                      {profile.section2_employment.experienceYears?.research || 0}
                    </div>
                    <div className="text-sm opacity-90">Research</div>
                  </div>
                  <div className="text-center p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl">
                    <div className="text-3xl font-bold mb-1">
                      {profile.section2_employment.experienceYears?.industry || 0}
                    </div>
                    <div className="text-sm opacity-90">Industry</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'qualifications':
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-8">
              {/* UG */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-500 text-white rounded-lg flex items-center justify-center">
                    <span className="font-bold">UG</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Undergraduate</h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-500">Degree</label>
                    <p className="font-medium text-gray-900">{profile.section3_qualifications.ug?.degree}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Specialization</label>
                    <p className="font-medium text-gray-900">{profile.section3_qualifications.ug?.specialization}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Institution</label>
                    <p className="font-medium text-gray-900">{profile.section3_qualifications.ug?.institution}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Year</label>
                    <p className="font-medium text-gray-900">{profile.section3_qualifications.ug?.year}</p>
                  </div>
                </div>
              </div>

              {/* PG */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-green-500 text-white rounded-lg flex items-center justify-center">
                    <span className="font-bold">PG</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Postgraduate</h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-500">Degree</label>
                    <p className="font-medium text-gray-900">{profile.section3_qualifications.pg?.degree}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Specialization</label>
                    <p className="font-medium text-gray-900">{profile.section3_qualifications.pg?.specialization}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Institution</label>
                    <p className="font-medium text-gray-900">{profile.section3_qualifications.pg?.institution}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Year</label>
                    <p className="font-medium text-gray-900">{profile.section3_qualifications.pg?.year}</p>
                  </div>
                </div>
              </div>

              {/* PhD if exists */}
              {profile.section3_qualifications.phd && (
                <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-500 text-white rounded-lg flex items-center justify-center">
                      <span className="font-bold">PhD</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">Doctoral Studies</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm text-gray-500">Thesis Title</label>
                      <p className="font-medium text-gray-900">{profile.section3_qualifications.phd.thesisTitle}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">University</label>
                      <p className="font-medium text-gray-900">{profile.section3_qualifications.phd.university}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Status</label>
                      <p className="font-medium text-gray-900">{profile.section3_qualifications.phd.status}</p>
                    </div>
                    {profile.section3_qualifications.phd.yearOfAward && (
                      <div>
                        <label className="text-sm text-gray-500">Year of Award</label>
                        <p className="font-medium text-gray-900">{profile.section3_qualifications.phd.yearOfAward}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Certifications */}
              {profile.section3_qualifications.certifications && profile.section3_qualifications.certifications.length > 0 && (
                <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <LucideBrain className="w-6 h-6 text-primary-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Certifications</h3>
                  </div>
                  <div className="space-y-3">
                    {profile.section3_qualifications.certifications.map((cert: any, index: number) => (
                      <div key={index} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium text-gray-900">{cert.courseName}</h4>
                            <p className="text-sm text-gray-600">{cert.platform} • {cert.year}</p>
                          </div>
                          {cert.certificateUrl && (
                            <a
                              href={cert.certificateUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                            >
                              View Certificate
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'teaching':
        return (
          <div className="space-y-6">
            {profile.section4_teaching.coursesTaught && profile.section4_teaching.coursesTaught.length > 0 ? (
              <>
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Courses Taught</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Subject</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Code</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Year</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Semester</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Type</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Hours/Week</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {profile.section4_teaching.coursesTaught.map((course: any, index: number) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-900">{course.subjectName}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">{course.courseCode}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">{course.academicYear}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">{course.semester}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${course.type === 'Theory' ? 'bg-blue-100 text-blue-800' :
                                course.type === 'Lab' ? 'bg-green-100 text-green-800' :
                                  'bg-purple-100 text-purple-800'
                                }`}>
                                {course.type}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">{course.hoursPerWeek}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {profile.section4_teaching.studentFeedbackScore && (
                  <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-2xl shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold">Student Feedback Score</h3>
                        <p className="text-green-100">Overall teaching effectiveness rating</p>
                      </div>
                      <div className="text-center">
                        <div className="text-5xl font-bold">{profile.section4_teaching.studentFeedbackScore}</div>
                        <div className="text-sm opacity-90">out of 5.0</div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
                <LucideSchool className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No courses added yet</h3>
                <p className="text-gray-600">Add your teaching experience to showcase your academic contributions.</p>
              </div>
            )}
          </div>
        );

      case 'research':
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-2xl shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <LucideBookOpen className="w-8 h-8" />
                  <span className="text-3xl font-bold">
                    {profile.section5_research.publications?.length || 0}
                  </span>
                </div>
                <h3 className="text-lg font-semibold">Total Publications</h3>
                <p className="text-green-100 text-sm">Journals, Conferences & Book Chapters</p>
              </div>

              <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-2xl shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <LucideUsers className="w-8 h-8" />
                  <span className="text-3xl font-bold">
                    {profile.section5_research.researchGuidance?.phdSupervised || 0}
                  </span>
                </div>
                <h3 className="text-lg font-semibold">PhD Scholars Guided</h3>
                <p className="text-purple-100 text-sm">Research supervision</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Research Guidance Summary</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl">
                  <div className="text-3xl font-bold mb-1">
                    {profile.section5_research.researchGuidance?.phdSupervised || 0}
                  </div>
                  <div className="text-sm opacity-90">PhD</div>
                </div>
                <div className="text-center p-6 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl">
                  <div className="text-3xl font-bold mb-1">
                    {profile.section5_research.researchGuidance?.pgSupervised || 0}
                  </div>
                  <div className="text-sm opacity-90">Postgraduate</div>
                </div>
                <div className="text-center p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl">
                  <div className="text-3xl font-bold mb-1">
                    {profile.section5_research.researchGuidance?.ugSupervised || 0}
                  </div>
                  <div className="text-sm opacity-90">Undergraduate</div>
                </div>
              </div>
            </div>

            {/* Citation Metrics */}
            {profile.section5_research.citationMetrics && (
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Citation Metrics</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {profile.section5_research.citationMetrics.hIndex !== undefined && (
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{profile.section5_research.citationMetrics.hIndex}</div>
                      <div className="text-sm text-gray-600">h-index</div>
                    </div>
                  )}
                  {profile.section5_research.citationMetrics.i10Index !== undefined && (
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{profile.section5_research.citationMetrics.i10Index}</div>
                      <div className="text-sm text-gray-600">i10-index</div>
                    </div>
                  )}
                  {profile.section5_research.citationMetrics.totalCitations !== undefined && (
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">{profile.section5_research.citationMetrics.totalCitations}</div>
                      <div className="text-sm text-gray-600">Total Citations</div>
                    </div>
                  )}
                  {profile.section5_research.citationMetrics.googleScholarUrl && (
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <a
                        href={profile.section5_research.citationMetrics.googleScholarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-yellow-600 hover:text-yellow-700 font-medium"
                      >
                        <LucideGlobe className="w-4 h-4" />
                        Google Scholar
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );

      case 'publications':
        return (
          <div className="space-y-6">
            {profile.section5_research.publications && profile.section5_research.publications.length > 0 ? (
              <div className="space-y-4">
                {profile.section5_research.publications.map((pub: any, index: number) => (
                  <div key={index} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="text-lg font-medium text-gray-900">{pub.title}</h4>
                      <span className={`px-3 py-1 text-sm font-medium rounded-full ${pub.type === 'Journal' ? 'bg-blue-100 text-blue-800' :
                        pub.type === 'Conference' ? 'bg-green-100 text-green-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                        {pub.type}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3">{pub.authors}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                        {pub.journalConference}
                      </span>
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                        {pub.year}
                      </span>
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                        {pub.indexing}
                      </span>
                    </div>
                    {(pub.doi || pub.url) && (
                      <div className="flex gap-4">
                        {pub.doi && (
                          <a
                            href={`https://doi.org/${pub.doi}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                          >
                            DOI: {pub.doi}
                          </a>
                        )}
                        {pub.url && (
                          <a
                            href={pub.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                          >
                            View Publication
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
                <LucideBookText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No publications added yet</h3>
                <p className="text-gray-600">Add your research publications to showcase your academic contributions.</p>
              </div>
            )}
          </div>
        );

      case 'projects':
        return (
          <div className="space-y-6">
            {(profile.section6_projects?.sponsoredProjects?.length > 0 ||
              profile.section6_projects?.consultancyWork?.length > 0) ? (
              <>
                {profile.section6_projects.sponsoredProjects.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Sponsored Projects</h3>
                    <div className="space-y-4">
                      {profile.section6_projects.sponsoredProjects.map((project: any, index: number) => (
                        <div key={index} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                          <div className="flex justify-between items-start mb-3">
                            <h4 className="text-lg font-medium text-gray-900">{project.title}</h4>
                            <span className={`px-3 py-1 text-sm font-medium rounded-full ${project.status === 'Completed' ? 'bg-green-100 text-green-800' :
                              project.status === 'Ongoing' ? 'bg-blue-100 text-blue-800' :
                                'bg-yellow-100 text-yellow-800'
                              }`}>
                              {project.status}
                            </span>
                          </div>
                          <p className="text-gray-600 mb-3">Funding Agency: {project.fundingAgency}</p>
                          <div className="flex flex-wrap gap-3">
                            <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                              ₹ {project.amountInLakhs} Lakhs
                            </span>
                            <span className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full">
                              {project.duration}
                            </span>
                            <span className="px-3 py-1 bg-purple-50 text-purple-700 text-sm rounded-full">
                              Role: {project.role}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {profile.section6_projects.consultancyWork.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Consultancy Work</h3>
                    <div className="space-y-4">
                      {profile.section6_projects.consultancyWork.map((consultancy: any, index: number) => (
                        <div key={index} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                          <h4 className="text-lg font-medium text-gray-900 mb-3">{consultancy.title}</h4>
                          <p className="text-gray-600 mb-3">Client: {consultancy.client}</p>
                          <div className="flex flex-wrap gap-3">
                            <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                              ₹ {consultancy.amountInLakhs} Lakhs
                            </span>
                            <span className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full">
                              {consultancy.duration}
                            </span>
                            {consultancy.completionDate && (
                              <span className="px-3 py-1 bg-purple-50 text-purple-700 text-sm rounded-full">
                                Completed: {new Date(consultancy.completionDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
                <LucideFolder className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No projects or consultancy work added yet</h3>
                <p className="text-gray-600">Add your projects and consultancy work to showcase your professional experience.</p>
              </div>
            )}
          </div>
        );

      case 'fdps':
        return (
          <div className="space-y-6">
            {/* Attended FDPs */}
            {profile.section7_fdps?.attended?.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">FDPs/Workshops Attended</h3>
                <div className="space-y-4">
                  {profile.section7_fdps.attended.map((fdp: any, index: number) => (
                    <div key={index} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                      <h4 className="text-lg font-medium text-gray-900 mb-2">{fdp.programName}</h4>
                      <div className="flex flex-wrap gap-3 mb-3">
                        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                          {fdp.type}
                        </span>
                        <span className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full">
                          {fdp.organizingBody}
                        </span>
                        <span className="px-3 py-1 bg-purple-50 text-purple-700 text-sm rounded-full">
                          {fdp.durationDays} days
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm">
                        {new Date(fdp.fromDate).toLocaleDateString()} - {new Date(fdp.toDate).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Conducted FDPs */}
            {profile.section7_fdps?.conducted?.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">FDPs/Workshops Conducted</h3>
                <div className="space-y-4">
                  {profile.section7_fdps.conducted.map((fdp: any, index: number) => (
                    <div key={index} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                      <h4 className="text-lg font-medium text-gray-900 mb-2">{fdp.programName}</h4>
                      <div className="flex flex-wrap gap-3 mb-3">
                        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                          {fdp.type}
                        </span>
                        <span className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full">
                          Role: {fdp.role}
                        </span>
                        <span className="px-3 py-1 bg-purple-50 text-purple-700 text-sm rounded-full">
                          {fdp.organizingBody}
                        </span>
                        {fdp.participantsCount && (
                          <span className="px-3 py-1 bg-yellow-50 text-yellow-700 text-sm rounded-full">
                            {fdp.participantsCount} participants
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm">
                        Date: {new Date(fdp.date).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(!profile.section7_fdps?.attended?.length && !profile.section7_fdps?.conducted?.length) && (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
                <LucideCast className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No FDPs/Workshops added yet</h3>
                <p className="text-gray-600">Add your faculty development programs and workshops.</p>
              </div>
            )}
          </div>
        );

      case 'responsibilities':
        return (
          <div className="space-y-6">
            {/* Roles */}
            {profile.section8_responsibilities?.roles?.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Administrative Roles</h3>
                <div className="space-y-4">
                  {profile.section8_responsibilities.roles.map((role: any, index: number) => (
                    <div key={index} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                      <h4 className="text-lg font-medium text-gray-900 mb-2">{role.roleName}</h4>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">
                          From: {new Date(role.fromDate).toLocaleDateString()}
                        </span>
                        {role.toDate ? (
                          <span className="text-sm text-gray-600">
                            To: {new Date(role.toDate).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                            Current
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Committees */}
            {profile.section8_responsibilities?.committees?.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Committee Memberships</h3>
                <div className="space-y-4">
                  {profile.section8_responsibilities.committees.map((committee: any, index: number) => (
                    <div key={index} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                      <h4 className="text-lg font-medium text-gray-900 mb-2">{committee.committeeName}</h4>
                      <div className="flex flex-wrap gap-4">
                        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                          Position: {committee.position}
                        </span>
                        <span className="text-sm text-gray-600">
                          From: {new Date(committee.fromDate).toLocaleDateString()}
                        </span>
                        {committee.toDate ? (
                          <span className="text-sm text-gray-600">
                            To: {new Date(committee.toDate).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                            Current
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(!profile.section8_responsibilities?.roles?.length && !profile.section8_responsibilities?.committees?.length) && (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
                <LucideClipboardList className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No responsibilities added yet</h3>
                <p className="text-gray-600">Add your administrative roles and committee memberships.</p>
              </div>
            )}
          </div>
        );

      case 'awards':
        return (
          <div className="space-y-6">
            {profile.section9_awards && profile.section9_awards.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {profile.section9_awards.map((award: any, index: number) => (
                  <div key={index} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="text-lg font-medium text-gray-900">{award.awardName}</h4>
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full">
                        {award.year}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3">{award.awardingBody}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className={`px-3 py-1 text-sm font-medium rounded-full ${award.category === 'Teaching' ? 'bg-blue-100 text-blue-800' :
                        award.category === 'Research' ? 'bg-green-100 text-green-800' :
                          award.category === 'Service' ? 'bg-purple-100 text-purple-800' :
                            'bg-gray-100 text-gray-800'
                        }`}>
                        {award.category}
                      </span>
                    </div>
                    {award.description && (
                      <p className="text-gray-700 text-sm">{award.description}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
                <LucideTrophy className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No awards added yet</h3>
                <p className="text-gray-600">Add your awards and honors to showcase your achievements.</p>
              </div>
            )}
          </div>
        );

      case 'memberships':
        return (
          <div className="space-y-6">
            {profile.section10_memberships && profile.section10_memberships.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {profile.section10_memberships.map((membership: any, index: number) => (
                  <div key={index} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                    <h4 className="text-lg font-medium text-gray-900 mb-2">{membership.organizationName}</h4>
                    <div className="space-y-2">
                      {membership.membershipId && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">ID:</span>
                          <span className="font-medium">{membership.membershipId}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Type:</span>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${membership.membershipType === 'Lifetime' ? 'bg-purple-100 text-purple-800' :
                          'bg-blue-100 text-blue-800'
                          }`}>
                          {membership.membershipType}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Joined:</span>
                        <span className="font-medium">{membership.yearJoined}</span>
                      </div>
                      {membership.validTill && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">Valid Till:</span>
                          <span className="font-medium">{membership.validTill}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
                <LucideNetwork className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No memberships added yet</h3>
                <p className="text-gray-600">Add your professional memberships and affiliations.</p>
              </div>
            )}
          </div>
        );

      case 'reports':
        return (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Inclusion in Reports</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                      <LucideUsers className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Faculty List</p>
                      <p className="text-sm text-gray-500">Include in department faculty directory</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${profile.section11_reports.includeInFacultyList
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                    }`}>
                    {profile.section11_reports.includeInFacultyList ? 'Included' : 'Excluded'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                      <LucideGraduationCap className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Qualification Matrix</p>
                      <p className="text-sm text-gray-500">Include in faculty qualification reports</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${profile.section11_reports.includeInQualificationMatrix
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                    }`}>
                    {profile.section11_reports.includeInQualificationMatrix ? 'Included' : 'Excluded'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                      <LucideBriefcase className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Experience Matrix</p>
                      <p className="text-sm text-gray-500">Include in faculty experience reports</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${profile.section11_reports.includeInExperienceMatrix
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                    }`}>
                    {profile.section11_reports.includeInExperienceMatrix ? 'Included' : 'Excluded'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-primary-500 to-primary-600 text-white p-6 rounded-2xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">PDF Report Generation</h3>
                  <p className="text-primary-100 text-sm mt-1">
                    Generate a comprehensive PDF report of your faculty profile
                  </p>
                </div>
                <button
                  onClick={handleGeneratePDF}
                  disabled={generatingPDF}
                  className="bg-white text-primary-600 hover:bg-gray-100 px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {generatingPDF ? (
                    <>
                      <LucideLoader2 className="w-5 h-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <LucideDownload className="w-5 h-5" />
                      Download PDF Report
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-primary-600">My Faculty Profile</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 ${getStatusColor(profile.status)}`}>
                {getStatusIcon(profile.status)}
                {profile.status}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-2">
                <LucideBriefcase className="w-4 h-4" />
                {profile.section2_employment.designation}
              </span>
              <span className="flex items-center gap-2">
                <LucideBuilding className="w-4 h-4" />
                {profile.section2_employment.department}
              </span>
              <span className="flex items-center gap-2">
                <LucideTarget className="w-4 h-4" />
                ID: {profile.facultyId}
              </span>
              <span className="flex items-center gap-2">
                <LucideCalendarDays className="w-4 h-4" />
                Updated: {new Date(profile.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => router.push('/teacher/profile/edit')}
              className="px-4 py-2 bg-primary-500 text-white hover:bg-primary-600 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <LucideEdit className="w-4 h-4" />
              Edit Profile
            </button>

            <button
              onClick={handleGeneratePDF}
              disabled={generatingPDF}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              {generatingPDF ? (
                <>
                  <LucideLoader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <LucideDownload className="w-4 h-4" />
                  PDF Report
                </>
              )}
            </button>

            {profile.status === 'Draft' && (
              <button
                onClick={() => handleSubmitProfile('Submitted')}
                className="px-4 py-2 bg-green-500 text-white hover:bg-green-600 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <LucideFileCheck className="w-4 h-4" />
                Submit for Review
              </button>
            )}
          </div>
        </div>

        {/* Profile Completion */}
        <div className="mb-8 bg-bg-elevated rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-primary-900">Profile Completion</h3>
              <p className="text-sm text-gray-600">Complete your profile for better visibility</p>
            </div>
            <span className="text-xl font-bold text-primary-600">{profileCompletion}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-primary-500 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${profileCompletion}%` }}
            ></div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {profileCompletion < 100 && (
              <span className="text-sm text-gray-600">
                Complete missing sections to reach 100%
              </span>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Teaching Experience</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {profile.section2_employment.experienceYears.teaching}
                  <span className="text-sm font-normal text-gray-500"> years</span>
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <LucideBriefcase className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Publications</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {profile.section5_research.publications?.length || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
                <LucideBookOpen className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">PhD Guided</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {profile.section5_research.researchGuidance?.phdSupervised || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
                <LucideUsers className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Projects</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {profile.section6_projects?.sponsoredProjects?.length || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-500/10 rounded-xl flex items-center justify-center">
                <LucideFolder className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
          {/* Navigation Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto">
              {[
                { id: 'overview', label: 'Overview', icon: LucideHome },
                { id: 'basic', label: 'Basic Info', icon: LucideUser },
                { id: 'employment', label: 'Employment', icon: LucideBriefcase },
                { id: 'qualifications', label: 'Qualifications', icon: LucideGraduationCap },
                { id: 'teaching', label: 'Teaching', icon: LucideSchool },
                { id: 'research', label: 'Research', icon: LucideBrain },
                { id: 'publications', label: 'Publications', icon: LucideFileText },
                { id: 'projects', label: 'Projects', icon: LucideFolder },
                { id: 'fdps', label: 'FDPs', icon: LucideCast },
                { id: 'responsibilities', label: 'Responsibilities', icon: LucideClipboardList },
                { id: 'awards', label: 'Awards', icon: LucideTrophy },
                { id: 'memberships', label: 'Memberships', icon: LucideNetwork },
                { id: 'reports', label: 'Reports', icon: LucideFileCheck },
              ].map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap border-b-2 ${activeSection === section.id
                    ? 'border-primary-500 text-primary-600 bg-primary-50'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                >
                  <section.icon className="w-4 h-4" />
                  {section.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {(() => {
                    switch (activeSection) {
                      case 'overview': return 'Profile Overview';
                      case 'basic': return 'Basic Information';
                      case 'employment': return 'Employment Details';
                      case 'qualifications': return 'Qualifications';
                      case 'teaching': return 'Teaching Experience';
                      case 'research': return 'Research Overview';
                      case 'publications': return 'Research Publications';
                      case 'projects': return 'Projects & Consultancy';
                      case 'fdps': return 'FDPs & Workshops';
                      case 'responsibilities': return 'Administrative Responsibilities';
                      case 'awards': return 'Awards & Honors';
                      case 'memberships': return 'Professional Memberships';
                      case 'reports': return 'Reports & Settings';
                      default: return 'Profile Information';
                    }
                  })()}
                </h2>
                <p className="text-gray-600 mt-1">
                  {(() => {
                    switch (activeSection) {
                      case 'overview': return 'Summary of your faculty profile and recent activities';
                      case 'basic': return 'Personal information and contact details';
                      case 'employment': return 'Employment history and experience details';
                      case 'qualifications': return 'Academic qualifications and certifications';
                      case 'teaching': return 'Courses taught and teaching experience';
                      case 'research': return 'Research contributions and guidance';
                      case 'publications': return 'Publications, books, and patents';
                      case 'projects': return 'Sponsored projects and consultancy work';
                      case 'fdps': return 'Faculty development programs attended and conducted';
                      case 'responsibilities': return 'Administrative roles and committee memberships';
                      case 'awards': return 'Awards, honors, and recognitions';
                      case 'memberships': return 'Professional society memberships';
                      case 'reports': return 'Report settings and PDF generation';
                      default: return 'View and manage your faculty information';
                    }
                  })()}
                </p>
              </div>
            </div>

            {renderSectionContent()}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-sm text-gray-600">
                Profile last updated: {new Date(profile.updatedAt).toLocaleString()}
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => router.push('/teacher/profile/edit')}
                  className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2"
                >
                  <LucideEdit className="w-4 h-4" />
                  Edit this section
                </button>
                <button
                  onClick={handleGeneratePDF}
                  disabled={generatingPDF}
                  className="px-4 py-2 bg-primary-500 text-white hover:bg-primary-600 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  {generatingPDF ? (
                    <>
                      <LucideLoader2 className="w-4 h-4 animate-spin" />
                      Generating PDF...
                    </>
                  ) : (
                    <>
                      <LucideDownload className="w-4 h-4" />
                      Download Full Profile
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}