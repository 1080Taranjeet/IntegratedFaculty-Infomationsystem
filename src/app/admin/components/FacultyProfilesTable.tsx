'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../../components/ui/table';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { 
  Eye, 
  Edit, 
  Download, 
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  User,
  BookOpen
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import { toast } from 'sonner';

interface FacultyProfile {
  _id: string;
  facultyId: string;
  userId: {
    _id: string;
    email: string;
    isApproved: boolean;
  };
  section1_basicProfile: {
    fullName: string;
    contactEmail: string;
    contactMobile: string;
    gender: string;
  };
  section2_employment: {
    department: string;
    designation: string;
    employmentType: string;
    experienceYears: {
      teaching: number;
      research: number;
      industry: number;
    };
  };
  section3_qualifications: {
    ug: {
      degree: string;
      institution: string;
    };
    pg: {
      degree: string;
      institution: string;
    };
    phd?: {
      status: string;
    };
  };
  section5_research: {
    publications: Array<any>;
  };
  status: string;
  createdAt: string;
}

interface FacultyProfilesTableProps {
  filters: {
    department?: string;
    designation?: string;
    status?: string;
    employmentType?: string;
    search?: string;
    page?: string;
  };
}

export default function FacultyProfilesTable({ filters }: FacultyProfilesTableProps) {
  const router = useRouter();
  const [profiles, setProfiles] = useState<FacultyProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: parseInt(filters.page || '1'),
    limit: 20,
    total: 0,
    pages: 1,
  });

  useEffect(() => {
    fetchProfiles();
  }, [filters]);

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.set(key, value);
      });

      queryParams.set('page', pagination.page.toString());
      queryParams.set('limit', pagination.limit.toString());

      const response = await fetch(`/api/admin/faculty-profiles?${queryParams}`);
      const data = await response.json();
      
      if (data.success) {
        setProfiles(data.data);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error('Error fetching profiles:', error);
      toast.error('Failed to load faculty profiles');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.pages) return;
    
    const newFilters = { ...filters, page: newPage.toString() };
    const queryParams = new URLSearchParams();
    
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) queryParams.set(key, value);
    });
    
    router.push(`/admin/profiles?${queryParams.toString()}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Submitted': return 'bg-blue-100 text-blue-800';
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Deactivated': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDepartmentColor = (dept: string) => {
    const colors: Record<string, string> = {
      'CSE': 'bg-purple-100 text-purple-800',
      'IT': 'bg-indigo-100 text-indigo-800',
      'ECE': 'bg-cyan-100 text-cyan-800',
      'EEE': 'bg-amber-100 text-amber-800',
      'MECH': 'bg-orange-100 text-orange-800',
      'CIVIL': 'bg-emerald-100 text-emerald-800',
    };
    return colors[dept] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 bg-gray-200 rounded animate-pulse"></div>
        ))}
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div className="text-center py-12">
        <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-text-secondary mb-2">
          No faculty profiles found
        </h3>
        <p className="text-text-tertiary">
          Try adjusting your filters or check back later.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Faculty ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Designation</TableHead>
              <TableHead>Qualifications</TableHead>
              <TableHead>Publications</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {profiles.map((profile) => (
              <TableRow key={profile._id}>
                <TableCell className="font-mono text-sm">
                  {profile.facultyId}
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">{profile.section1_basicProfile.fullName}</p>
                    <p className="text-sm text-text-tertiary">
                      {profile.section1_basicProfile.contactEmail}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={getDepartmentColor(profile.section2_employment.department)}>
                    {profile.section2_employment.department}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">{profile.section2_employment.designation}</p>
                    <p className="text-sm text-text-tertiary">
                      {profile.section2_employment.employmentType}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <p className="text-sm">
                      UG: {profile.section3_qualifications.ug.degree}
                    </p>
                    <p className="text-sm">
                      PG: {profile.section3_qualifications.pg.degree}
                    </p>
                    {profile.section3_qualifications.phd && (
                      <p className="text-sm text-success">
                        PhD: {profile.section3_qualifications.phd.status}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-text-tertiary" />
                    <span>{profile.section5_research.publications.length}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={getStatusColor(profile.status)}>
                    {profile.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => router.push(`/admin/profiles/${profile._id}`)}>
                        <Eye className="h-4 w-4 mr-2" />
                        View Profile
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => router.push(`/admin/profiles/${profile._id}/edit`)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Profile
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => {
                        navigator.clipboard.writeText(profile.facultyId);
                        toast.success('Faculty ID copied to clipboard');
                      }}>
                        <User className="h-4 w-4 mr-2" />
                        Copy ID
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => {
                        const link = document.createElement('a');
                        link.href = `/api/admin/faculty-profiles/export?facultyId=${profile.facultyId}`;
                        link.click();
                      }}>
                        <Download className="h-4 w-4 mr-2" />
                        Export Profile
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-text-secondary">
          Showing {profiles.length} of {pagination.total} profiles
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={pagination.page === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
              const pageNum = i + 1;
              return (
                <Button
                  key={pageNum}
                  variant={pagination.page === pageNum ? "default" : "outline"}
                  size="sm"
                  onClick={() => handlePageChange(pageNum)}
                  className="w-8 h-8 p-0"
                >
                  {pageNum}
                </Button>
              );
            })}
            
            {pagination.pages > 5 && (
              <>
                <span className="text-text-tertiary">...</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.pages)}
                  className="w-8 h-8 p-0"
                >
                  {pagination.pages}
                </Button>
              </>
            )}
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={pagination.page === pagination.pages}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}