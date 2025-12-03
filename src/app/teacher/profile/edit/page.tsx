'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import dynamic from 'next/dynamic';
import { toast } from 'sonner';
import {
  LucideSave,
  LucideArrowLeft,
  LucideUser,
  LucideBriefcase,
  LucideGraduationCap,
  LucideBookOpen,
  LucideTrendingUp,
  LucideFolder,
  LucideUsers,
  LucideAward,
  LucideBookmark,
  LucideFileText,
  LucideCheck,
  LucideChevronRight,
  LucideChevronLeft,
  LucideUpload,
  LucideImage,
  LucidePlus,
  LucideTrash2
} from 'lucide-react';

// Import schemas and types
import { completeFacultyProfileSchema } from '@/app/lib/db/schemas/faculty-profile.schema';
import type { IFacultyProfile } from '@/app/lib/db/models/FacultyProfile';

// Define tabs configuration
const tabs = [
  { id: 'basic', label: 'Basic Info', icon: LucideUser, sectionKey: 'section1_basicProfile' },
  { id: 'employment', label: 'Employment', icon: LucideBriefcase, sectionKey: 'section2_employment' },
  { id: 'qualifications', label: 'Qualifications', icon: LucideGraduationCap, sectionKey: 'section3_qualifications' },
  { id: 'teaching', label: 'Teaching', icon: LucideBookOpen, sectionKey: 'section4_teaching' },
  { id: 'research', label: 'Research', icon: LucideTrendingUp, sectionKey: 'section5_research' },
  { id: 'projects', label: 'Projects', icon: LucideFolder, sectionKey: 'section6_projects' },
  { id: 'fdps', label: 'FDPs', icon: LucideUsers, sectionKey: 'section7_fdps' },
  { id: 'responsibilities', label: 'Responsibilities', icon: LucideAward, sectionKey: 'section8_responsibilities' },
  { id: 'awards', label: 'Awards', icon: LucideBookmark, sectionKey: 'section9_awards' },
  { id: 'memberships', label: 'Memberships', icon: LucideFileText, sectionKey: 'section10_memberships' },
  { id: 'reports', label: 'Reports', icon: LucideCheck, sectionKey: 'section11_reports' },
];

// Dynamic imports for sections
const BasicInfoSection = dynamic(() => import('./sections/BasicInfoSection'), {
  loading: () => <div className="h-64 bg-bg-secondary rounded-xl animate-pulse" />
});
const EmploymentSection = dynamic(() => import('./sections/EmploymentSection'), {
  loading: () => <div className="h-64 bg-bg-secondary rounded-xl animate-pulse" />
});
const QualificationsSection = dynamic(() => import('./sections/QualificationsSection'), {
  loading: () => <div className="h-64 bg-bg-secondary rounded-xl animate-pulse" />
});
const TeachingSection = dynamic(() => import('./sections/TeachingSection'), {
  loading: () => <div className="h-64 bg-bg-secondary rounded-xl animate-pulse" />
});
const ResearchSection = dynamic(() => import('./sections/ResearchSection'), {
  loading: () => <div className="h-64 bg-bg-secondary rounded-xl animate-pulse" />
});
const ProjectsSection = dynamic(() => import('./sections/ProjectsSection'), {
  loading: () => <div className="h-64 bg-bg-secondary rounded-xl animate-pulse" />
});
const FDPSection = dynamic(() => import('./sections/FDPSection'), {
  loading: () => <div className="h-64 bg-bg-secondary rounded-xl animate-pulse" />
});
const ResponsibilitiesSection = dynamic(() => import('./sections/ResponsibilitiesSection'), {
  loading: () => <div className="h-64 bg-bg-secondary rounded-xl animate-pulse" />
});
const AwardsSection = dynamic(() => import('./sections/AwardsSection'), {
  loading: () => <div className="h-64 bg-bg-secondary rounded-xl animate-pulse" />
});
const MembershipsSection = dynamic(() => import('./sections/MembershipsSection'), {
  loading: () => <div className="h-64 bg-bg-secondary rounded-xl animate-pulse" />
});
const ReportsSection = dynamic(() => import('./sections/ReportsSection'), {
  loading: () => <div className="h-64 bg-bg-secondary rounded-xl animate-pulse" />
});

export default function TeacherProfileEditPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState('basic');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<IFacultyProfile | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const methods = useForm({
    resolver: zodResolver(completeFacultyProfileSchema),
    defaultValues: getDefaultValues(session?.user?.email || '')
  });

    function getDefaultValues(email: string) {
    return {
      section1_basicProfile: {
        fullName: '',
        gender: undefined,
        dateOfBirth: undefined,
        contactMobile: '',
        contactEmail: email,
        address: '',
        photographUrl: ''
      },
      section2_employment: {
        designation: undefined,
        department: undefined,
        dateOfJoining: undefined,
        dateOfJoiningDesignation: undefined,
        experienceYears: { teaching: 0, research: 0, industry: 0 },
        employmentType: undefined
      },
      section3_qualifications: {
        ug: { degree: '', specialization: '', institution: '', year: new Date().getFullYear() },
        pg: { degree: '', specialization: '', institution: '', year: new Date().getFullYear() },
        phd: undefined,
        certifications: []
      },
      section4_teaching: { coursesTaught: [], studentFeedbackScore: undefined },
      section5_research: {
        publications: [],
        books: [],
        patents: [],
        researchGuidance: { phdSupervised: 0, pgSupervised: 0, ugSupervised: 0 },
        citationMetrics: {}
      },
      section6_projects: { sponsoredProjects: [], consultancyWork: [] },
      section7_fdps: { attended: [], conducted: [] },
      section8_responsibilities: { roles: [], committees: [] },
      section9_awards: [],
      section10_memberships: [],
      section11_reports: {
        includeInFacultyList: true,
        includeInQualificationMatrix: true,
        includeInExperienceMatrix: true
      }
    };
  }

  useEffect(() => {
    if (sessionStatus === 'unauthenticated') {
      router.push('/auth/login?callbackUrl=/teacher/profile/edit');
    } else if (sessionStatus === 'authenticated') {
      fetchProfile();
    }
  }, [sessionStatus, router]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/teacher/profile');
      
      if (!response.ok) {
        if (response.status === 404) {
          // No profile exists yet, use defaults
          setProfile(null);
          return;
        }
        throw new Error('Failed to fetch profile');
      }
      
      const { data } = await response.json();
      setProfile(data);
      
      // Reset form with profile data
      if (data) {
        const formData = {
          section1_basicProfile: {
            fullName: data.section1_basicProfile?.fullName || '',
            gender: data.section1_basicProfile?.gender || '',
            dateOfBirth: data.section1_basicProfile?.dateOfBirth ? new Date(data.section1_basicProfile.dateOfBirth) : undefined,
            contactMobile: data.section1_basicProfile?.contactMobile || '',
            contactEmail: data.section1_basicProfile?.contactEmail || session?.user?.email || '',
            address: data.section1_basicProfile?.address || '',
            photographUrl: data.section1_basicProfile?.photographUrl || ''
          },
          section2_employment: data.section2_employment || {},
          section3_qualifications: data.section3_qualifications || {},
          section4_teaching: data.section4_teaching || { coursesTaught: [] },
          section5_research: data.section5_research || { publications: [], books: [], patents: [], researchGuidance: {}, citationMetrics: {} },
          section6_projects: data.section6_projects || { sponsoredProjects: [], consultancyWork: [] },
          section7_fdps: data.section7_fdps || { attended: [], conducted: [] },
          section8_responsibilities: data.section8_responsibilities || { roles: [], committees: [] },
          section9_awards: data.section9_awards || [],
          section10_memberships: data.section10_memberships || [],
          section11_reports: data.section11_reports || {}
        };
        
        methods.reset(formData);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (file: File) => {
  if (!file.type.startsWith('image/')) {
    toast.error('Please upload an image file (JPEG, PNG, GIF, WebP)');
    return;
  }
  
  if (file.size > 5 * 1024 * 1024) { // 5MB limit
    toast.error('Image must be less than 5MB');
    return;
  }

  try {
    setUploadingPhoto(true);
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'profile');
    
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'Upload failed');
    }
    
    // Update the form value with the signed URL
    methods.setValue('section1_basicProfile.photographUrl', result.data.url);
    
    // Update profile state
    if (profile) {
      setProfile({
        ...profile,
        section1_basicProfile: {
          ...profile.section1_basicProfile,
          photographUrl: result.data.url
        }
      });
    }
    
    toast.success('Profile photo uploaded successfully');
    
  } catch (error: any) {
    console.error('Upload error:', error);
    toast.error(error.message || 'Failed to upload photo');
  } finally {
    setUploadingPhoto(false);
  }
};

  const handleSaveSection = useCallback(async (sectionKey: string) => {
    setSaving(true);
    
    try {
      const data = methods.getValues();
      const sectionData = data[sectionKey as keyof typeof data];
      
      const response = await fetch('/api/teacher/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section: sectionKey,
          data: sectionData
        })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        toast.success('Section saved successfully');
        
        // Update local profile state
        if (profile) {
          setProfile({
            ...profile,
            [sectionKey]: sectionData
          });
        }
        
        return true;
      } else {
        throw new Error(result.error || 'Failed to save section');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to save section');
      return false;
    } finally {
      setSaving(false);
    }
  }, [methods, profile]);

  const handleSaveAll = async () => {
    setSaving(true);
    
    try {
      const data = methods.getValues();
      const completeData = {
        ...data,
        userId: (session?.user as any)?.id,
        facultyId: profile?.facultyId || `FAC-${Date.now().toString().slice(-6)}`,
        status: profile?.status || 'Draft'
      };
      
      const response = await fetch('/api/teacher/profile', {
        method: profile ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(completeData)
      });
      
      const result = await response.json();
      
      if (response.ok) {
        toast.success(profile ? 'Profile updated successfully' : 'Profile created successfully');
        await fetchProfile(); // Refresh profile data
      } else {
        throw new Error(result.error || 'Failed to save profile');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForReview = async () => {
    setSaving(true);
    
    try {
      const data = methods.getValues();
      const completeData = {
        ...data,
        userId: (session?.user as any)?.id,
        facultyId: profile?.facultyId || `FAC-${Date.now().toString().slice(-6)}`,
        status: 'Submitted'
      };
      
      const response = await fetch('/api/teacher/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(completeData)
      });
      
      const result = await response.json();
      
      if (response.ok) {
        toast.success('Profile submitted for review');
        router.push('/teacher/dashboard');
      } else {
        throw new Error(result.error || 'Failed to submit profile');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-bg-secondary rounded w-1/4"></div>
            <div className="h-12 bg-bg-secondary rounded-lg w-3/4"></div>
            <div className="h-64 bg-bg-secondary rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <div className="min-h-screen bg-bg-primary p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <button
                onClick={() => router.push('/teacher/dashboard')}
                className="flex items-center gap-2 text-primary-600 hover:text-primary-700 transition-colors mb-4"
              >
                <LucideArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </button>
              <h1 className="text-3xl font-bold text-text-primary">
                {profile ? 'Edit Your Profile' : 'Create Your Profile'}
              </h1>
              <p className="text-text-secondary mt-2">
                Complete all sections to showcase your academic achievements
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleSaveAll}
                disabled={saving}
                className="px-4 py-2 border border-border rounded-lg hover:bg-bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving...' : 'Save All Changes'}
              </button>
              
              {profile?.status === 'Draft' && (
                <button
                  onClick={handleSubmitForReview}
                  disabled={saving}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Submit for Review
                </button>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          {profile && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-text-secondary">Profile Completion</span>
                <span className="text-sm font-medium text-primary-600">
                  {tabs.filter(tab => profile[tab.sectionKey as keyof IFacultyProfile]).length}/{tabs.length} sections
                </span>
              </div>
              <div className="h-2 bg-bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary-500 transition-all duration-300"
                  style={{ 
                    width: `${(tabs.filter(tab => profile[tab.sectionKey as keyof IFacultyProfile]).length / tabs.length) * 100}%` 
                  }}
                />
              </div>
              <div className="flex justify-between text-xs text-text-tertiary mt-1">
                <span>Draft</span>
                <span className={`font-medium ${
                  profile.status === 'Submitted' ? 'text-status-submitted' : 
                  profile.status === 'Approved' ? 'text-status-approved' : 
                  'text-status-draft'
                }`}>
                  {profile.status}
                </span>
              </div>
            </div>
          )}

          {/* Tab Navigation */}
          <div className="mb-8 overflow-x-auto">
            <div className="flex space-x-1 min-w-max pb-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-primary-500 text-white'
                      : profile?.[tab.sectionKey as keyof IFacultyProfile]
                      ? 'bg-success/20 text-success'
                      : 'bg-bg-secondary text-text-secondary hover:bg-bg-elevated'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                  {profile?.[tab.sectionKey as keyof IFacultyProfile] && (
                    <LucideCheck className="w-3 h-3 ml-1" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Form Content */}
          <div className="card p-4 md:p-6 mb-8">
            {activeTab === 'basic' && (
              <BasicInfoSection 
                onSave={() => handleSaveSection('section1_basicProfile')}
                onPhotoUpload={handlePhotoUpload}
                uploadingPhoto={uploadingPhoto}
                saving={saving}
              />
            )}
            
            {activeTab === 'employment' && (
              <EmploymentSection 
                onSave={() => handleSaveSection('section2_employment')}
                saving={saving}
              />
            )}
            
            {activeTab === 'qualifications' && (
              <QualificationsSection 
                onSave={() => handleSaveSection('section3_qualifications')}
                saving={saving}
              />
            )}
            
            {activeTab === 'teaching' && (
              <TeachingSection 
                onSave={() => handleSaveSection('section4_teaching')}
                saving={saving}
              />
            )}
            
            {activeTab === 'research' && (
              <ResearchSection 
                onSave={() => handleSaveSection('section5_research')}
                saving={saving}
              />
            )}
            
            {activeTab === 'projects' && (
              <ProjectsSection 
                onSave={() => handleSaveSection('section6_projects')}
                saving={saving}
              />
            )}
            
            {activeTab === 'fdps' && (
              <FDPSection 
                onSave={() => handleSaveSection('section7_fdps')}
                saving={saving}
              />
            )}
            
            {activeTab === 'responsibilities' && (
              <ResponsibilitiesSection 
                onSave={() => handleSaveSection('section8_responsibilities')}
                saving={saving}
              />
            )}
            
            {activeTab === 'awards' && (
              <AwardsSection 
                onSave={() => handleSaveSection('section9_awards')}
                saving={saving}
              />
            )}
            
            {activeTab === 'memberships' && (
              <MembershipsSection 
                onSave={() => handleSaveSection('section10_memberships')}
                saving={saving}
              />
            )}
            
            {activeTab === 'reports' && (
              <ReportsSection 
                onSave={() => handleSaveSection('section11_reports')}
                saving={saving}
              />
            )}

            {/* Form Navigation */}
            <div className="flex justify-between items-center mt-8 pt-8 border-t border-border">
              <div>
                {activeTab !== 'basic' && (
                  <button
                    type="button"
                    onClick={() => {
                      const currentIndex = tabs.findIndex(t => t.id === activeTab);
                      setActiveTab(tabs[currentIndex - 1]?.id || 'basic');
                    }}
                    className="flex items-center gap-2 text-primary-600 hover:text-primary-700"
                  >
                    <LucideChevronLeft className="w-4 h-4" />
                    Previous: {tabs[tabs.findIndex(t => t.id === activeTab) - 1]?.label}
                  </button>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => handleSaveSection(tabs.find(t => t.id === activeTab)?.sectionKey || '')}
                  className="btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : `Save ${tabs.find(t => t.id === activeTab)?.label}`}
                </button>
                
                {activeTab !== 'reports' && (
                  <button
                    type="button"
                    onClick={() => {
                      const currentIndex = tabs.findIndex(t => t.id === activeTab);
                      setActiveTab(tabs[currentIndex + 1]?.id || 'reports');
                    }}
                    className="flex items-center gap-2 px-4 py-2 border border-primary-500 text-primary-600 rounded-lg hover:bg-primary-50 transition-colors"
                  >
                    Next: {tabs[tabs.findIndex(t => t.id === activeTab) + 1]?.label}
                    <LucideChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-text-tertiary">Jump to:</span>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`text-sm px-3 py-1 rounded-full ${
                  activeTab === tab.id
                    ? 'bg-primary-500 text-white'
                    : profile?.[tab.sectionKey as keyof IFacultyProfile]
                    ? 'bg-success/20 text-success'
                    : 'bg-bg-secondary text-text-secondary hover:bg-bg-elevated'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </FormProvider>
  );
}