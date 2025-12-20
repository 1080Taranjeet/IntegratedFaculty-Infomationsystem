'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/app/components/ui/card';
import { Users, BookOpen, Briefcase, Award, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

interface FacultyStatsProps {
  filters: {
    department?: string;
    designation?: string;
    status?: string;
    employmentType?: string;
    search?: string;
  };
}

interface StatsData {
  total: number;
  totalPublications: number;
  totalProjects: number;
  avgTeachingExp: string;
  avgResearchExp: string;
  departmentStats: Record<string, number>;
}

export default function FacultyStats({ filters }: FacultyStatsProps) {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [filters]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.set(key, value);
      });

      const response = await fetch(`/api/admin/faculty-profiles?${queryParams}&limit=1`);
      const data = await response.json();
      
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {[...Array(5)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-6 bg-gray-200 rounded w-3/4"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Total Faculty</p>
              <p className="text-2xl font-bold text-text-primary mt-1">{stats.total}</p>
            </div>
            <Users className="h-8 w-8 text-primary-500" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Publications</p>
              <p className="text-2xl font-bold text-text-primary mt-1">{stats.totalPublications}</p>
            </div>
            <BookOpen className="h-8 w-8 text-success" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Sponsored Projects</p>
              <p className="text-2xl font-bold text-text-primary mt-1">{stats.totalProjects}</p>
            </div>
            <Briefcase className="h-8 w-8 text-info" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Avg Teaching Exp</p>
              <p className="text-2xl font-bold text-text-primary mt-1">{stats.avgTeachingExp} yrs</p>
            </div>
            <TrendingUp className="h-8 w-8 text-warning" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Avg Research Exp</p>
              <p className="text-2xl font-bold text-text-primary mt-1">{stats.avgResearchExp} yrs</p>
            </div>
            <Award className="h-8 w-8 text-purple-500" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}