'use client';

import { useState, useEffect } from 'react';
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
  LucidePlus
} from 'lucide-react';
import { toast } from 'sonner';

interface TeacherProfile {
  _id: string;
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
  section5_research: {
    publications: Array<any>;
    researchGuidance: {
      phdSupervised: number;
      pgSupervised: number;
      ugSupervised: number;
    };
  };
  status: 'Draft' | 'Submitted' | 'Approved' | 'Deactivated';
  createdAt: string;
  updatedAt: string;
}

export default function TeacherDashboardPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('basic');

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
      if (!response.ok) throw new Error('Failed to fetch profile');
      const data = await response.json();
      setProfile(data.data);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-bg-secondary rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-bg-secondary rounded-xl"></div>
              ))}
            </div>
            <div className="h-96 bg-bg-secondary rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-bg-primary p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 text-primary-500">
              <LucideUser className="w-full h-full opacity-50" />
            </div>
            <h1 className="text-3xl font-bold text-text-primary mb-4">
              Welcome to Your Faculty Dashboard
            </h1>
            <p className="text-text-secondary mb-8 max-w-2xl mx-auto">
              You haven't created your faculty profile yet. Complete your profile to 
              track your academic achievements, research contributions, and professional growth.
            </p>
            <button
              onClick={() => router.push('/teacher/profile/edit')}
              className="btn-primary text-lg px-8 py-3"
            >
              <LucidePlus className="w-5 h-5 inline mr-2" />
              Create Your Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">
              My Faculty Profile
            </h1>
            <div className="flex items-center gap-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                profile.status === 'Approved' 
                  ? 'bg-status-approved/20 text-status-approved' 
                  : profile.status === 'Submitted'
                  ? 'bg-status-submitted/20 text-status-submitted'
                  : 'bg-status-draft/20 text-status-draft'
              }`}>
                {profile.status}
              </span>
              <span className="text-sm text-text-tertiary">
                Last updated: {new Date(profile.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => router.push('/teacher/profile/edit')}
              className="btn-primary flex items-center gap-2"
            >
              <LucideEdit className="w-4 h-4" />
              Edit Profile
            </button>
            
            {profile.status === 'Draft' && (
              <button
                onClick={() => handleSubmitProfile('Submitted')}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Submit for Review
              </button>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-primary-500 to-primary-600 text-white p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <LucideBriefcase className="w-8 h-8" />
              <span className="text-3xl font-bold">
                {profile.section2_employment.experienceYears.teaching}
              </span>
            </div>
            <h3 className="text-lg font-semibold">Teaching Experience</h3>
            <p className="text-primary-100 text-sm">Years</p>
          </div>

          <div className="bg-gradient-to-br from-sdg-4 to-sdg-4/80 text-white p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <LucideBookOpen className="w-8 h-8" />
              <span className="text-3xl font-bold">
                {profile.section5_research.publications.length}
              </span>
            </div>
            <h3 className="text-lg font-semibold">Publications</h3>
            <p className="text-sdg-4/80 text-sm">Research output</p>
          </div>

          <div className="bg-gradient-to-br from-sdg-9 to-sdg-9/80 text-white p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <LucideUsers className="w-8 h-8" />
              <span className="text-3xl font-bold">
                {profile.section5_research.researchGuidance.phdSupervised}
              </span>
            </div>
            <h3 className="text-lg font-semibold">PhD Supervised</h3>
            <p className="text-sdg-9/80 text-sm">Research guidance</p>
          </div>
        </div>

        {/* Profile Sections Navigation */}
        <div className="mb-8 overflow-x-auto">
          <div className="flex space-x-2 min-w-max">
            {[
              { id: 'basic', label: 'Basic Info', icon: LucideUser },
              { id: 'employment', label: 'Employment', icon: LucideBriefcase },
              { id: 'qualifications', label: 'Qualifications', icon: LucideGraduationCap },
              { id: 'research', label: 'Research', icon: LucideTrendingUp },
              { id: 'publications', label: 'Publications', icon: LucideFileText },
            ].map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                  activeSection === section.id
                    ? 'bg-primary-500 text-white'
                    : 'bg-bg-secondary text-text-secondary hover:bg-bg-elevated'
                }`}
              >
                <section.icon className="w-4 h-4" />
                {section.label}
              </button>
            ))}
          </div>
        </div>

        {/* Profile Content */}
        <div className="card p-6">
          {activeSection === 'basic' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-text-primary mb-6">Basic Information</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Full Name
                    </label>
                    <div className="p-3 bg-bg-secondary rounded-lg">
                      <p className="text-text-primary">{profile.section1_basicProfile.fullName}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Gender
                    </label>
                    <div className="p-3 bg-bg-secondary rounded-lg">
                      <p className="text-text-primary">{profile.section1_basicProfile.gender}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Date of Birth
                    </label>
                    <div className="p-3 bg-bg-secondary rounded-lg">
                      <p className="text-text-primary">
                        {new Date(profile.section1_basicProfile.dateOfBirth).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Contact Information
                    </label>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 bg-bg-secondary rounded-lg">
                        <LucidePhone className="w-4 h-4 text-primary-500" />
                        <span>{profile.section1_basicProfile.contactMobile}</span>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-bg-secondary rounded-lg">
                        <LucideMail className="w-4 h-4 text-primary-500" />
                        <span>{profile.section1_basicProfile.contactEmail}</span>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-bg-secondary rounded-lg">
                        <LucideMapPin className="w-4 h-4 text-primary-500 mt-1" />
                        <span>{profile.section1_basicProfile.address}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'employment' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-text-primary mb-6">Employment Details</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Designation
                    </label>
                    <div className="p-3 bg-bg-secondary rounded-lg">
                      <p className="text-text-primary font-medium">{profile.section2_employment.designation}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Department
                    </label>
                    <div className="p-3 bg-bg-secondary rounded-lg">
                      <p className="text-text-primary font-medium">{profile.section2_employment.department}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Date of Joining
                    </label>
                    <div className="p-3 bg-bg-secondary rounded-lg">
                      <p className="text-text-primary">
                        {new Date(profile.section2_employment.dateOfJoining).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Employment Type
                    </label>
                    <div className="p-3 bg-bg-secondary rounded-lg">
                      <p className="text-text-primary">{profile.section2_employment.employmentType}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-4">
                    Experience (Years)
                  </label>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-xl">
                      <div className="text-3xl font-bold mb-1">
                        {profile.section2_employment.experienceYears.teaching}
                      </div>
                      <div className="text-sm opacity-90">Teaching</div>
                    </div>
                    <div className="text-center p-4 bg-gradient-to-br from-sdg-4 to-sdg-4/80 text-white rounded-xl">
                      <div className="text-3xl font-bold mb-1">
                        {profile.section2_employment.experienceYears.research}
                      </div>
                      <div className="text-sm opacity-90">Research</div>
                    </div>
                    <div className="text-center p-4 bg-gradient-to-br from-sdg-9 to-sdg-9/80 text-white rounded-xl">
                      <div className="text-3xl font-bold mb-1">
                        {profile.section2_employment.experienceYears.industry}
                      </div>
                      <div className="text-sm opacity-90">Industry</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'qualifications' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-text-primary mb-6">Qualifications</h2>
              
              <div className="grid md:grid-cols-2 gap-8">
                {/* UG */}
                <div className="bg-bg-secondary p-6 rounded-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-primary-500 text-white rounded-lg flex items-center justify-center">
                      <span className="font-bold">UG</span>
                    </div>
                    <h3 className="text-lg font-semibold">Undergraduate</h3>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-text-secondary">Degree</label>
                      <p className="font-medium">{profile.section3_qualifications.ug.degree}</p>
                    </div>
                    <div>
                      <label className="text-sm text-text-secondary">Specialization</label>
                      <p className="font-medium">{profile.section3_qualifications.ug.specialization}</p>
                    </div>
                    <div>
                      <label className="text-sm text-text-secondary">Institution</label>
                      <p className="font-medium">{profile.section3_qualifications.ug.institution}</p>
                    </div>
                    <div>
                      <label className="text-sm text-text-secondary">Year</label>
                      <p className="font-medium">{profile.section3_qualifications.ug.year}</p>
                    </div>
                  </div>
                </div>

                {/* PG */}
                <div className="bg-bg-secondary p-6 rounded-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-sdg-4 text-white rounded-lg flex items-center justify-center">
                      <span className="font-bold">PG</span>
                    </div>
                    <h3 className="text-lg font-semibold">Postgraduate</h3>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-text-secondary">Degree</label>
                      <p className="font-medium">{profile.section3_qualifications.pg.degree}</p>
                    </div>
                    <div>
                      <label className="text-sm text-text-secondary">Specialization</label>
                      <p className="font-medium">{profile.section3_qualifications.pg.specialization}</p>
                    </div>
                    <div>
                      <label className="text-sm text-text-secondary">Institution</label>
                      <p className="font-medium">{profile.section3_qualifications.pg.institution}</p>
                    </div>
                    <div>
                      <label className="text-sm text-text-secondary">Year</label>
                      <p className="font-medium">{profile.section3_qualifications.pg.year}</p>
                    </div>
                  </div>
                </div>

                {/* PhD if exists */}
                {profile.section3_qualifications.phd && (
                  <div className="md:col-span-2 bg-bg-secondary p-6 rounded-xl">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-sdg-9 text-white rounded-lg flex items-center justify-center">
                        <span className="font-bold">PhD</span>
                      </div>
                      <h3 className="text-lg font-semibold">Doctoral Studies</h3>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm text-text-secondary">Thesis Title</label>
                        <p className="font-medium">{profile.section3_qualifications.phd.thesisTitle}</p>
                      </div>
                      <div>
                        <label className="text-sm text-text-secondary">University</label>
                        <p className="font-medium">{profile.section3_qualifications.phd.university}</p>
                      </div>
                      <div>
                        <label className="text-sm text-text-secondary">Status</label>
                        <p className="font-medium">{profile.section3_qualifications.phd.status}</p>
                      </div>
                      {profile.section3_qualifications.phd.yearOfAward && (
                        <div>
                          <label className="text-sm text-text-secondary">Year of Award</label>
                          <p className="font-medium">{profile.section3_qualifications.phd.yearOfAward}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}