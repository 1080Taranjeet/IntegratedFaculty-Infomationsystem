// @/app/components/sections/ResponsibilitiesSection.tsx
import { useFormContext, useFieldArray } from 'react-hook-form';
import ArrayField from '../components/ArrayField';

interface ResponsibilitiesSectionProps {
  onSave: () => void;
  saving: boolean;
}

export default function ResponsibilitiesSection({ onSave, saving }: ResponsibilitiesSectionProps) {
  const { register, control, formState: { errors } } = useFormContext();
  
  const { fields: roleFields, append: appendRole, remove: removeRole } = useFieldArray({
    control,
    name: 'section8_responsibilities.roles'
  });
  
  const { fields: committeeFields, append: appendCommittee, remove: removeCommittee } = useFieldArray({
    control,
    name: 'section8_responsibilities.committees'
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary">
          Roles & Responsibilities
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
      
      {/* Roles */}
      <ArrayField
        title="Administrative Roles"
        fields={roleFields}
        onAdd={() => appendRole({
          roleName: '',
          fromDate: new Date(),
          toDate: undefined
        })}
        onRemove={removeRole}
        renderItem={(field, index) => (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Role Name *</label>
              <input
                {...register(`section8_responsibilities.roles.${index}.roleName`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="e.g., Head of Department"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">From Date *</label>
              <input
                type="date"
                {...register(`section8_responsibilities.roles.${index}.fromDate`, { valueAsDate: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">To Date</label>
              <input
                type="date"
                {...register(`section8_responsibilities.roles.${index}.toDate`, { valueAsDate: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="Optional"
              />
            </div>
          </div>
        )}
      />

      {/* Committees */}
      <ArrayField
        title="Committees"
        fields={committeeFields}
        onAdd={() => appendCommittee({
          committeeName: '',
          position: '',
          fromDate: new Date(),
          toDate: undefined
        })}
        onRemove={removeCommittee}
        renderItem={(field, index) => (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Committee Name *</label>
              <input
                {...register(`section8_responsibilities.committees.${index}.committeeName`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="e.g., Academic Council"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Position *</label>
              <input
                {...register(`section8_responsibilities.committees.${index}.position`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="e.g., Member"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">From Date *</label>
              <input
                type="date"
                {...register(`section8_responsibilities.committees.${index}.fromDate`, { valueAsDate: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">To Date</label>
              <input
                type="date"
                {...register(`section8_responsibilities.committees.${index}.toDate`, { valueAsDate: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="Optional"
              />
            </div>
          </div>
        )}
      />
    </div>
  );
}