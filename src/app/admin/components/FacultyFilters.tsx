'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/app/components/ui/select';
import { Input } from '@/app/components/ui/input';
import { Button } from '@/app/components/ui/button';
import { Label } from '@/app/components/ui/label';
import { 
  Search, 
  Filter, 
  X,
  Building,
  Briefcase,
  UserCheck,
  Calendar
} from 'lucide-react';

interface FacultyFiltersProps {
  currentFilters: {
    department?: string;
    designation?: string;
    status?: string;
    employmentType?: string;
    search?: string;
  };
}

const departments = ['IT', 'CSE', 'ECE', 'EEE', 'MECH', 'CIVIL'];
const designations = ['Professor', 'Associate Professor', 'Assistant Professor', 'Visiting Faculty'];
const statuses = ['Draft', 'Submitted', 'Approved', 'Deactivated'];
const employmentTypes = ['Permanent', 'Contract', 'Visiting'];

// Default placeholder values (non-empty strings)
const DEFAULTS = {
  department: 'All Departments',
  designation: 'All Designations',
  status: 'All Statuses',
  employmentType: 'All Types',
};

export default function FacultyFilters({ currentFilters }: FacultyFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  
  const [filters, setFilters] = useState({
    department: currentFilters.department || DEFAULTS.department,
    designation: currentFilters.designation || DEFAULTS.designation,
    status: currentFilters.status || DEFAULTS.status,
    employmentType: currentFilters.employmentType || DEFAULTS.employmentType,
    search: currentFilters.search || '',
  });

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      // Only add to query params if it's not a default placeholder value
      if (value && !Object.values(DEFAULTS).includes(value)) {
        queryParams.set(key, value);
      }
    });

    router.push(`${pathname}?${queryParams.toString()}`);
  };

  const clearFilters = () => {
    setFilters({
      department: DEFAULTS.department,
      designation: DEFAULTS.designation,
      status: DEFAULTS.status,
      employmentType: DEFAULTS.employmentType,
      search: '',
    });
    router.push(pathname);
  };

  const hasActiveFilters = Object.entries(filters).some(([key, value]) => 
    key !== 'search' && value && !Object.values(DEFAULTS).includes(value)
  ) || !!filters.search;

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="space-y-2">
        <Label htmlFor="search" className="flex items-center gap-2">
          <Search className="h-4 w-4" />
          Search
        </Label>
        <Input
          id="search"
          placeholder="Search by name, ID, email..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
        />
      </div>

      {/* Department */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Building className="h-4 w-4" />
          Department
        </Label>
        <Select
          value={filters.department}
          onValueChange={(value) => handleFilterChange('department', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder={DEFAULTS.department} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={DEFAULTS.department}>{DEFAULTS.department}</SelectItem>
            {departments.map(dept => (
              <SelectItem key={dept} value={dept}>{dept}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Designation */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Briefcase className="h-4 w-4" />
          Designation
        </Label>
        <Select
          value={filters.designation}
          onValueChange={(value) => handleFilterChange('designation', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder={DEFAULTS.designation} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={DEFAULTS.designation}>{DEFAULTS.designation}</SelectItem>
            {designations.map(designation => (
              <SelectItem key={designation} value={designation}>{designation}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Status */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <UserCheck className="h-4 w-4" />
          Status
        </Label>
        <Select
          value={filters.status}
          onValueChange={(value) => handleFilterChange('status', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder={DEFAULTS.status} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={DEFAULTS.status}>{DEFAULTS.status}</SelectItem>
            {statuses.map(status => (
              <SelectItem key={status} value={status}>{status}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Employment Type */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Employment Type
        </Label>
        <Select
          value={filters.employmentType}
          onValueChange={(value) => handleFilterChange('employmentType', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder={DEFAULTS.employmentType} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={DEFAULTS.employmentType}>{DEFAULTS.employmentType}</SelectItem>
            {employmentTypes.map(type => (
              <SelectItem key={type} value={type}>{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-4">
        <Button 
          onClick={applyFilters} 
          className="flex-1 flex items-center gap-2"
        >
          <Filter className="h-4 w-4" />
          Apply Filters
        </Button>
        
        {hasActiveFilters && (
          <Button
            variant="outline"
            onClick={clearFilters}
            className="flex items-center gap-2"
          >
            <X className="h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="pt-4 border-t">
          <p className="text-sm font-medium text-text-secondary mb-2">Active Filters:</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(filters).map(([key, value]) => {
              if (!value || Object.values(DEFAULTS).includes(value)) return null;
              
              let displayValue = value;
              let label = key;
              
              if (key === 'department') label = 'Dept';
              if (key === 'employmentType') label = 'Type';
              
              return (
                <span
                  key={key}
                  className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 text-xs px-2 py-1 rounded-full"
                >
                  {label}: {displayValue}
                  <button
                    onClick={() => handleFilterChange(key as keyof typeof filters, DEFAULTS[key as keyof typeof DEFAULTS])}
                    className="hover:text-primary-900"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}