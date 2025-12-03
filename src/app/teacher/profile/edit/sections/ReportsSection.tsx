// @/app/components/sections/ReportsSection.tsx
import { useFormContext } from 'react-hook-form';
import { LucideInfo } from 'lucide-react';

interface ReportsSectionProps {
  onSave: () => void;
  saving: boolean;
}

export default function ReportsSection({ onSave, saving }: ReportsSectionProps) {
  const { register, formState: { errors } } = useFormContext();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary">
          Report Settings
        </h2>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving...' : 'Save Section'}
        </button>
      </div>
      
      <div className="bg-bg-secondary p-6 rounded-xl space-y-6">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            {...register('section11_reports.includeInFacultyList')}
            className="mt-1 w-5 h-5 text-primary-600 bg-bg-primary border-border rounded focus:ring-primary-500"
          />
          <div>
            <label className="font-medium text-text-primary block">
              Include in Faculty List
            </label>
            <p className="text-sm text-text-secondary">
              Show this profile in the public faculty directory
            </p>
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            {...register('section11_reports.includeInQualificationMatrix')}
            className="mt-1 w-5 h-5 text-primary-600 bg-bg-primary border-border rounded focus:ring-primary-500"
          />
          <div>
            <label className="font-medium text-text-primary block">
              Include in Qualification Matrix
            </label>
            <p className="text-sm text-text-secondary">
              Include in qualification analysis reports for accreditation
            </p>
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            {...register('section11_reports.includeInExperienceMatrix')}
            className="mt-1 w-5 h-5 text-primary-600 bg-bg-primary border-border rounded focus:ring-primary-500"
          />
          <div>
            <label className="font-medium text-text-primary block">
              Include in Experience Matrix
            </label>
            <p className="text-sm text-text-secondary">
              Include in experience analysis reports for accreditation
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 p-4 bg-info/10 border border-info/20 rounded-lg">
        <LucideInfo className="w-5 h-5 text-info" />
        <p className="text-sm text-text-secondary">
          These settings control how your profile appears in various institutional reports and directories.
        </p>
      </div>
    </div>
  );
}