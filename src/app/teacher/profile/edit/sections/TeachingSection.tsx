// @/app/components/sections/TeachingSection.tsx
import { useFormContext, useFieldArray } from 'react-hook-form';
import ArrayField from '../components/ArrayField';

interface TeachingSectionProps {
  onSave: () => void;
  saving: boolean;
}

export default function TeachingSection({ onSave, saving }: TeachingSectionProps) {
  const { register, control, formState: { errors } } = useFormContext();
  
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'section4_teaching.coursesTaught'
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary">
          Teaching Information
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
      
      <ArrayField
        title="Courses Taught"
        fields={fields}
        onAdd={() => append({
          academicYear: '',
          semester: '',
          subjectName: '',
          courseCode: '',
          hoursPerWeek: 1,
          type: 'Theory'
        })}
        onRemove={remove}
        renderItem={(field, index) => (
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-text-secondary mb-2">Academic Year *</label>
              <input
                {...register(`section4_teaching.coursesTaught.${index}.academicYear`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="e.g., 2023-24"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Semester *</label>
              <select
                {...register(`section4_teaching.coursesTaught.${index}.semester`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              >
                <option value="">Select semester</option>
                <option value="Odd">Odd</option>
                <option value="Even">Even</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Subject Name *</label>
              <input
                {...register(`section4_teaching.coursesTaught.${index}.subjectName`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="Subject name"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Course Code *</label>
              <input
                {...register(`section4_teaching.coursesTaught.${index}.courseCode`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="e.g., CS101"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Hours Per Week *</label>
              <input
                type="number"
                min="1"
                max="20"
                {...register(`section4_teaching.coursesTaught.${index}.hoursPerWeek`, { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Course Type *</label>
              <select
                {...register(`section4_teaching.coursesTaught.${index}.type`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              >
                <option value="Theory">Theory</option>
                <option value="Lab">Lab</option>
                <option value="Project">Project</option>
              </select>
            </div>
          </div>
        )}
      />
      
      <div className="mt-6">
        <label className="block text-sm font-medium text-text-secondary mb-2">
          Student Feedback Score (0-5)
        </label>
        <input
          type="number"
          min="0"
          max="5"
          step="0.1"
          {...register('section4_teaching.studentFeedbackScore', { valueAsNumber: true })}
          className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="Average rating out of 5"
        />
      </div>
    </div>
  );
}