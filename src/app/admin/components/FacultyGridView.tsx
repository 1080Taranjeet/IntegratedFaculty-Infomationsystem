'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/app/components/ui/avatar';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Mail, Phone, Briefcase, Search } from 'lucide-react';
import { cn } from '../../lib/utils/utils';

interface GridViewProps {
  filters: Record<string, string>;
}

interface FacultyProfile {
  facultyId: string;
  fullName: string;
  email: string;
  department: string;
  designation: string;
  status: string;
  dateOfJoining: string;
  totalPublications: number;
  totalProjects: number;
  teachingExperience: number;
  researchExperience: number;
  phdStatus: string;
  mobile?: string;
}

interface ApiResponse {
  success: boolean;
  data: any[]; // This is the actual array of profiles
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  stats: any;
}

async function fetchFacultyProfiles(filters: Record<string, string>): Promise<FacultyProfile[]> {
  try {
    const params = new URLSearchParams(filters as Record<string, string>);
    const response = await fetch(`/api/admin/faculty-profiles?${params.toString()}`);
    
    if (!response.ok) {
      console.error('Failed to fetch profiles:', response.status);
      return [];
    }
    
    const result: ApiResponse = await response.json();
    
    // Check if the request was successful and result.data exists
    if (!result.success || !Array.isArray(result.data)) {
      console.error('Invalid data format:', result);
      return [];
    }
    
    // Map the API response to the FacultyProfile interface
    return result.data.map(profile => ({
      facultyId: profile.facultyId || 'N/A',
      fullName: profile.section1_basicProfile?.fullName || 'N/A',
      email: profile.section1_basicProfile?.contactEmail || 'N/A',
      department: profile.section2_employment?.department || 'N/A',
      designation: profile.section2_employment?.designation || 'N/A',
      status: profile.status || 'N/A',
      dateOfJoining: profile.section2_employment?.dateOfJoining || 'N/A',
      totalPublications: profile.section5_research?.publications?.length || 0,
      totalProjects: (profile.section6_projects?.sponsoredProjects?.length || 0) + 
                    (profile.section6_projects?.consultancyWork?.length || 0),
      teachingExperience: profile.section2_employment?.experienceYears?.teaching || 0,
      researchExperience: profile.section2_employment?.experienceYears?.research || 0,
      phdStatus: profile.section3_qualifications?.phd?.status || 'N/A',
      mobile: profile.section1_basicProfile?.contactMobile,
    }));
  } catch (error) {
    console.error('Error fetching profiles:', error);
    return [];
  }
}

export default function FacultyGridView({ filters }: GridViewProps) {
  const [profiles, setProfiles] = useState<FacultyProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let isMounted = true;
    
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await fetchFacultyProfiles(filters);
        if (isMounted) {
          setProfiles(data);
        }
      } catch (error) {
        console.error('Error in useEffect:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    fetchData();
    
    return () => {
      isMounted = false;
    };
  }, [filters]);

  const filteredProfiles = useMemo(() => {
    if (!searchQuery) return profiles;
    
    const query = searchQuery.toLowerCase();
    return profiles.filter(profile => 
      profile.fullName.toLowerCase().includes(query) ||
      profile.facultyId.toLowerCase().includes(query) ||
      profile.department.toLowerCase().includes(query) ||
      profile.designation.toLowerCase().includes(query)
    );
  }, [profiles, searchQuery]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return 'bg-status-approved text-white';
      case 'submitted': return 'bg-status-submitted text-white';
      case 'draft': return 'bg-status-draft text-white';
      case 'rejected': return 'bg-status-rejected text-white';
      case 'deactivated': return 'bg-gray-500 text-white';
      default: return 'bg-gray-400 text-white';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-gray-200" />
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="h-3 bg-gray-200 rounded" />
              <div className="h-3 bg-gray-200 rounded" />
              <div className="h-3 bg-gray-200 rounded w-5/6" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50 text-text-secondary" />
          <h3 className="text-lg font-medium text-text-primary mb-2">No Faculty Found</h3>
          <p className="text-text-secondary">No profiles match your current filters.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
        <Input
          placeholder="Search faculty profiles..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 xl:grid-cols-2 gap-6">
        {filteredProfiles.map((profile) => (
          <Card 
            key={profile.facultyId} 
            className="group hover:shadow-lg hover:shadow-primary-500/5 transition-all duration-300 hover:-translate-y-1"
          >
            <CardHeader className="flex flex-row items-center gap-4">
              <Avatar className="h-12 w-12 ring-2 ring-primary-500/10 transition-transform group-hover:scale-110">
                <AvatarImage 
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${profile.fullName}`} 
                  alt={profile.fullName} 
                />
                <AvatarFallback className="bg-primary-100 text-primary-700 font-semibold">
                  {getInitials(profile.fullName)}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <CardTitle className="text-base truncate">{profile.fullName}</CardTitle>
                <CardDescription className="text-sm">{profile.facultyId}</CardDescription>
              </div>
              
              <Badge className={cn("text-xs", getStatusColor(profile.status))}>
                {profile.status}
              </Badge>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">Department:</span>
                  <span className="font-medium">{profile.department}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">Designation:</span>
                  <span className="font-medium">{profile.designation}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">PhD Status:</span>
                  <span className="font-medium">{profile.phdStatus}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-border">
                <div className="text-center p-2 bg-bg-secondary rounded-md">
                  <div className="text-lg font-semibold text-primary-600">{profile.totalPublications}</div>
                  <div className="text-xs text-text-secondary">Publications</div>
                </div>
                <div className="text-center p-2 bg-bg-secondary rounded-md">
                  <div className="text-lg font-semibold text-primary-600">{profile.totalProjects}</div>
                  <div className="text-xs text-text-secondary">Projects</div>
                </div>
                <div className="text-center p-2 bg-bg-secondary rounded-md">
                  <div className="text-lg font-semibold text-primary-600">{profile.teachingExperience}y</div>
                  <div className="text-xs text-text-secondary">Teaching</div>
                </div>
                <div className="text-center p-2 bg-bg-secondary rounded-md">
                  <div className="text-lg font-semibold text-primary-600">{profile.researchExperience}y</div>
                  <div className="text-xs text-text-secondary">Research</div>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex gap-2">
              <Button size="sm" variant="outline" className="flex-1" onClick={() => window.location.href = `/admin/profiles/${profile.facultyId}`}>
                View Profile
              </Button>
              <Button size="sm" className="px-3">
                <Mail className="h-4 w-4" />
              </Button>
              {profile.mobile && (
                <Button size="sm" className="px-3">
                  <Phone className="h-4 w-4" />
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}