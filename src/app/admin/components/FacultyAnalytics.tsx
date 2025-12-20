'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, 
  PolarRadiusAxis, Radar, ScatterChart, Scatter
} from 'recharts';
import { Users, BookOpen, Briefcase, Calendar } from 'lucide-react';

interface AnalyticsProps {
  filters: Record<string, string>;
}

interface FacultyProfile {
  facultyId: string;
  department: string;
  designation: string;
  status: string;
  totalPublications: number;
  totalProjects: number;
  teachingExperience: number;
  researchExperience: number;
  phdStatus: string;
  dateOfJoining: string;
}

async function fetchFacultyAnalytics(filters: Record<string, string>): Promise<FacultyProfile[]> {
  try {
    const params = new URLSearchParams(filters as Record<string, string>);
    const response = await fetch(`/api/admin/faculty-profiles?${params.toString()}`);
    
    if (!response.ok) {
      console.error('Failed to fetch analytics:', response.status);
      return [];
    }
    
    const data = await response.json();
    
    // API now returns raw array for analytics view
    if (!Array.isArray(data)) {
      console.error('Invalid data format - expected array:', data);
      return [];
    }
    
    return data.map(profile => ({
      facultyId: profile.facultyId || 'N/A',
      department: profile.section2_employment?.department || 'N/A',
      designation: profile.section2_employment?.designation || 'N/A',
      status: profile.status || 'N/A',
      totalPublications: profile.section5_research?.publications?.length || 0,
      totalProjects: (profile.section6_projects?.sponsoredProjects?.length || 0) + 
                    (profile.section6_projects?.consultancyWork?.length || 0),
      teachingExperience: profile.section2_employment?.experienceYears?.teaching || 0,
      researchExperience: profile.section2_employment?.experienceYears?.research || 0,
      phdStatus: profile.section3_qualifications?.phd?.status || 'N/A',
      dateOfJoining: profile.section2_employment?.dateOfJoining || 'N/A',
    }));
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return [];
  }
}

export default function FacultyAnalytics({ filters }: AnalyticsProps) {
  const [profiles, setProfiles] = useState<FacultyProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // FIX: Changed from useMemo to useEffect
  useEffect(() => {
    let isMounted = true;
    
    setLoading(true);
    fetchFacultyAnalytics(filters)
      .then(data => {
        if (isMounted) {
          setProfiles(data);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });
    
    return () => {
      isMounted = false;
    };
  }, [filters]);

  const analytics = useMemo(() => {
    if (!profiles.length) return null;

    // Department Distribution
    const deptData = Object.entries(
      profiles.reduce((acc, p) => {
        acc[p.department] = (acc[p.department] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    ).map(([name, value]) => ({ name, value }));

    // Status Distribution
    const statusData = Object.entries(
      profiles.reduce((acc, p) => {
        acc[p.status] = (acc[p.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    ).map(([name, value]) => ({ name, value, fill: getStatusColor(name) }));

    // Experience Range Distribution
    const expRanges = {
      '0-5 years': profiles.filter(p => p.teachingExperience <= 5).length,
      '6-10 years': profiles.filter(p => p.teachingExperience > 5 && p.teachingExperience <= 10).length,
      '11-15 years': profiles.filter(p => p.teachingExperience > 10 && p.teachingExperience <= 15).length,
      '16+ years': profiles.filter(p => p.teachingExperience > 15).length,
    };
    const expData = Object.entries(expRanges).map(([range, count]) => ({ range, count }));

    // Top Departments by Publications
    const deptPublications = Object.entries(
      profiles.reduce((acc, p) => {
        acc[p.department] = (acc[p.department] || 0) + p.totalPublications;
        return acc;
      }, {} as Record<string, number>)
    ).sort((a, b) => b[1] - a[1]).slice(0, 5)
     .map(([name, publications]) => ({ name, publications }));

    // Projects vs Publications Scatter
    const scatterData = profiles.map(p => ({
      x: p.totalPublications,
      y: p.totalProjects,
      department: p.department,
      faculty: p.facultyId,
    }));

    // Designation Breakdown
    const designationData = Object.entries(
      profiles.reduce((acc, p) => {
        acc[p.designation] = (acc[p.designation] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    ).map(([name, value]) => ({ name, value }));

    // Monthly Joining Trend (last 12 months)
    const last12Months = Array.from({ length: 12 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      return date.toISOString().slice(0, 7); // YYYY-MM
    }).reverse();

    const monthlyJoining = last12Months.map(month => ({
      month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      count: profiles.filter(p => p.dateOfJoining.startsWith(month)).length,
    }));

    return {
      deptData,
      statusData,
      expData,
      deptPublications,
      scatterData,
      designationData,
      monthlyJoining,
      totalFaculty: profiles.length,
      avgPublications: (profiles.reduce((sum, p) => sum + p.totalPublications, 0) / profiles.length).toFixed(1),
      avgProjects: (profiles.reduce((sum, p) => sum + p.totalProjects, 0) / profiles.length).toFixed(1),
      avgExperience: (profiles.reduce((sum, p) => sum + p.teachingExperience, 0) / profiles.length).toFixed(1),
    };
  }, [profiles]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return 'var(--color-status-approved)';
      case 'submitted': return 'var(--color-status-submitted)';
      case 'draft': return 'var(--color-status-draft)';
      case 'rejected': return 'var(--color-status-rejected)';
      default: return 'var(--color-text-secondary)';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse h-96" />
          ))}
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50 text-text-secondary" />
          <h3 className="text-lg font-medium text-text-primary mb-2">No Data Available</h3>
          <p className="text-text-secondary">No profiles found for analytics.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-text-secondary">Total Faculty</CardTitle>
            <Users className="h-4 w-4 text-primary-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-text-primary">{analytics.totalFaculty}</div>
            <p className="text-xs text-text-secondary">Active profiles</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-text-secondary">Avg Publications</CardTitle>
            <BookOpen className="h-4 w-4 text-primary-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-text-primary">{analytics.avgPublications}</div>
            <p className="text-xs text-text-secondary">Per faculty</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-text-secondary">Avg Projects</CardTitle>
            <Briefcase className="h-4 w-4 text-primary-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-text-primary">{analytics.avgProjects}</div>
            <p className="text-xs text-text-secondary">Per faculty</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-text-secondary">Avg Experience</CardTitle>
            <Calendar className="h-4 w-4 text-primary-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-text-primary">{analytics.avgExperience}y</div>
            <p className="text-xs text-text-secondary">Teaching experience</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="experience">Experience</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Department Distribution</CardTitle>
                <CardDescription>Faculty count by department</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.deptData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="name" tick={{ fill: 'var(--color-text-secondary)' }} />
                    <YAxis tick={{ fill: 'var(--color-text-secondary)' }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'var(--color-bg-elevated)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="value" fill="var(--color-primary-500)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status Overview</CardTitle>
                <CardDescription>Profile status breakdown</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analytics.statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="departments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top Departments by Publications</CardTitle>
              <CardDescription>Total publications per department</CardDescription>
            </CardHeader>
            <CardContent className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.deptPublications} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis type="number" tick={{ fill: 'var(--color-text-secondary)' }} />
                  <YAxis dataKey="name" type="category" tick={{ fill: 'var(--color-text-secondary)' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--color-bg-elevated)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="publications" fill="var(--color-secondary-500)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="experience" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Experience Distribution</CardTitle>
                <CardDescription>Faculty by experience range</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={analytics.expData}>
                    <PolarGrid stroke="var(--color-border)" />
                    <PolarAngleAxis dataKey="range" tick={{ fill: 'var(--color-text-secondary)' }} />
                    <PolarRadiusAxis tick={{ fill: 'var(--color-text-secondary)' }} />
                    <Radar 
                      name="Faculty Count" 
                      dataKey="count" 
                      stroke="var(--color-primary-500)" 
                      fill="var(--color-primary-500)" 
                      fillOpacity={0.3} 
                    />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Designation Breakdown</CardTitle>
                <CardDescription>Faculty by designation</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.designationData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fill: 'var(--color-text-secondary)' }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis tick={{ fill: 'var(--color-text-secondary)' }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'var(--color-bg-elevated)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="value" fill="var(--color-primary-600)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Joining Trend</CardTitle>
              <CardDescription>New faculty joinings in last 12 months</CardDescription>
            </CardHeader>
            <CardContent className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.monthlyJoining}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="month" tick={{ fill: 'var(--color-text-secondary)' }} />
                  <YAxis tick={{ fill: 'var(--color-text-secondary)' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--color-bg-elevated)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '8px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="var(--color-primary-500)" 
                    strokeWidth={2}
                    dot={{ fill: 'var(--color-primary-500)', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Publications vs Projects</CardTitle>
              <CardDescription>Correlation between publications and projects by faculty</CardDescription>
            </CardHeader>
            <CardContent className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis 
                    type="number" 
                    dataKey="x" 
                    name="Publications" 
                    tick={{ fill: 'var(--color-text-secondary)' }}
                    label={{ value: 'Total Publications', position: 'insideBottom', offset: -5 }}
                  />
                  <YAxis 
                    type="number" 
                    dataKey="y" 
                    name="Projects" 
                    tick={{ fill: 'var(--color-text-secondary)' }}
                    label={{ value: 'Total Projects', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }}
                    contentStyle={{ 
                      backgroundColor: 'var(--color-bg-elevated)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '8px'
                    }}
                    formatter={(value, name, props) => {
                      if (name === 'x') return [value, 'Publications'];
                      if (name === 'y') return [value, 'Projects'];
                      return [value, name];
                    }}
                  />
                  <Scatter data={analytics.scatterData} fill="var(--color-primary-500)" />
                </ScatterChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}