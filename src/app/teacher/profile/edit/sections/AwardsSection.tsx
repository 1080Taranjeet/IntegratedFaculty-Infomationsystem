// @/app/components/sections/AwardsSection.tsx
import { useFormContext, useFieldArray } from 'react-hook-form';
import ArrayField from '../components/ArrayField';

interface AwardsSectionProps {
  onSave: () => void;
  saving: boolean;
}

export default function AwardsSection({ onSave, saving }: AwardsSectionProps) {
  const { register, control, formState: { errors } } = useFormContext();
  
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'section9_awards'
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary">
          Awards & Honors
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
        title="Awards"
        fields={fields}
        onAdd={() => append({
          awardName: '',
          awardingBody: '',
          category: 'Teaching',
          year: new Date().getFullYear(),
          description: ''
        })}
        onRemove={remove}
        renderItem={(field, index) => (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Award Name *</label>
              <input
                {...register(`section9_awards.${index}.awardName`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Awarding Body *</label>
              <input
                {...register(`section9_awards.${index}.awardingBody`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Category *</label>
              <select
                {...register(`section9_awards.${index}.category`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              >
                <option value="Teaching">Teaching</option>
                <option value="Research">Research</option>
                <option value="Service">Service</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Year *</label>
              <input
                type="number"
                min="1950"
                max={new Date().getFullYear()}
                {...register(`section9_awards.${index}.year`, { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Description</label>
              <textarea
                {...register(`section9_awards.${index}.description`)}
                rows={3}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="Optional description"
              />
            </div>
          </div>
        )}
        emptyMessage="No awards added yet"
      />
    </div>
  );
}