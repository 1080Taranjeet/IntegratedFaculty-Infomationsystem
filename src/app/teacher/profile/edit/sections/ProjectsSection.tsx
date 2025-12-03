// @/app/components/sections/ProjectsSection.tsx
import { useFormContext, useFieldArray } from 'react-hook-form';
import ArrayField from '../components/ArrayField';

interface ProjectsSectionProps {
  onSave: () => void;
  saving: boolean;
}

export default function ProjectsSection({ onSave, saving }: ProjectsSectionProps) {
  const { register, control, formState: { errors } } = useFormContext();
  
  const { fields: sponsoredFields, append: appendSponsored, remove: removeSponsored } = useFieldArray({
    control,
    name: 'section6_projects.sponsoredProjects'
  });
  
  const { fields: consultancyFields, append: appendConsultancy, remove: removeConsultancy } = useFieldArray({
    control,
    name: 'section6_projects.consultancyWork'
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary">
          Projects & Consultancy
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
      
      {/* Sponsored Projects */}
      <ArrayField
        title="Sponsored Projects"
        fields={sponsoredFields}
        onAdd={() => appendSponsored({
          title: '',
          fundingAgency: '',
          amountInLakhs: 0,
          duration: '',
          role: 'Principal Investigator',
          status: 'Ongoing'
        })}
        onRemove={removeSponsored}
        renderItem={(field, index) => (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Title *</label>
              <input
                {...register(`section6_projects.sponsoredProjects.${index}.title`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Funding Agency *</label>
              <input
                {...register(`section6_projects.sponsoredProjects.${index}.fundingAgency`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Amount (₹ Lakhs) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                {...register(`section6_projects.sponsoredProjects.${index}.amountInLakhs`, { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Duration *</label>
              <input
                {...register(`section6_projects.sponsoredProjects.${index}.duration`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="e.g., 3 years"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Role *</label>
              <select
                {...register(`section6_projects.sponsoredProjects.${index}.role`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              >
                <option value="Principal Investigator">Principal Investigator</option>
                <option value="Co-Investigator">Co-Investigator</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Status *</label>
              <select
                {...register(`section6_projects.sponsoredProjects.${index}.status`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              >
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
                <option value="Sanctioned">Sanctioned</option>
              </select>
            </div>
          </div>
        )}
      />

      {/* Consultancy Work */}
      <ArrayField
        title="Consultancy Work"
        fields={consultancyFields}
        onAdd={() => appendConsultancy({
          title: '',
          client: '',
          amountInLakhs: 0,
          duration: '',
          completionDate: undefined
        })}
        onRemove={removeConsultancy}
        renderItem={(field, index) => (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Title *</label>
              <input
                {...register(`section6_projects.consultancyWork.${index}.title`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Client *</label>
              <input
                {...register(`section6_projects.consultancyWork.${index}.client`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Amount (₹ Lakhs) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                {...register(`section6_projects.consultancyWork.${index}.amountInLakhs`, { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Duration *</label>
              <input
                {...register(`section6_projects.consultancyWork.${index}.duration`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Completion Date</label>
              <input
                type="date"
                {...register(`section6_projects.consultancyWork.${index}.completionDate`, { valueAsDate: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
          </div>
        )}
      />
    </div>
  );
}