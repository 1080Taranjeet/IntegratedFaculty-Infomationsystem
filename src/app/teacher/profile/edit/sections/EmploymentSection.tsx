import { useFormContext } from 'react-hook-form';

interface EmploymentSectionProps {
  onSave: () => void;
  saving: boolean;
}

export default function EmploymentSection({ onSave, saving }: EmploymentSectionProps) {
  const { register, formState: { errors } } = useFormContext();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary">
          Employment Details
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
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Designation */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Designation *
          </label>
          <select
            {...register('section2_employment.designation')}
            className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">Select designation</option>
            <option value="Professor">Professor</option>
            <option value="Associate Professor">Associate Professor</option>
            <option value="Assistant Professor">Assistant Professor</option>
            <option value="Visiting Faculty">Visiting Faculty</option>
          </select>
          {errors.section2_employment?.designation && (
            <p className="mt-1 text-sm text-error">
              {errors.section2_employment.designation.message as string}
            </p>
          )}
        </div>

        {/* Department */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Department *
          </label>
          <select
            {...register('section2_employment.department')}
            className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">Select department</option>
            <option value="IT">Information Technology</option>
            <option value="CSE">Computer Science & Engineering</option>
            <option value="ECE">Electronics & Communication</option>
            <option value="EEE">Electrical & Electronics</option>
            <option value="MECH">Mechanical Engineering</option>
            <option value="CIVIL">Civil Engineering</option>
          </select>
          {errors.section2_employment?.department && (
            <p className="mt-1 text-sm text-error">
              {errors.section2_employment.department.message as string}
            </p>
          )}
        </div>

        {/* Date of Joining */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Date of Joining *
          </label>
          <input
            type="date"
            {...register('section2_employment.dateOfJoining', { valueAsDate: true })}
            className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          {errors.section2_employment?.dateOfJoining && (
            <p className="mt-1 text-sm text-error">
              {errors.section2_employment.dateOfJoining.message as string}
            </p>
          )}
        </div>

        {/* Date of Joining Current Designation */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Date of Joining Current Designation *
          </label>
          <input
            type="date"
            {...register('section2_employment.dateOfJoiningDesignation', { valueAsDate: true })}
            className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          {errors.section2_employment?.dateOfJoiningDesignation && (
            <p className="mt-1 text-sm text-error">
              {errors.section2_employment.dateOfJoiningDesignation.message as string}
            </p>
          )}
        </div>

        {/* Employment Type */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Employment Type *
          </label>
          <select
            {...register('section2_employment.employmentType')}
            className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">Select type</option>
            <option value="Permanent">Permanent</option>
            <option value="Contract">Contract</option>
            <option value="Visiting">Visiting</option>
          </select>
          {errors.section2_employment?.employmentType && (
            <p className="mt-1 text-sm text-error">
              {errors.section2_employment.employmentType.message as string}
            </p>
          )}
        </div>

        {/* Experience Years */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-text-secondary mb-4">
            Experience (Years) *
          </label>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-text-secondary mb-2">Teaching</label>
              <input
                type="number"
                min="0"
                max="50"
                {...register('section2_employment.experienceYears.teaching', { valueAsNumber: true })}
                className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Research</label>
              <input
                type="number"
                min="0"
                max="50"
                {...register('section2_employment.experienceYears.research', { valueAsNumber: true })}
                className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Industry</label>
              <input
                type="number"
                min="0"
                max="50"
                {...register('section2_employment.experienceYears.industry', { valueAsNumber: true })}
                className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
          {errors.section2_employment?.experienceYears && (
            <p className="mt-1 text-sm text-error">
              Please enter valid experience years (0-50)
            </p>
          )}
        </div>
      </div>
    </div>
  );
}