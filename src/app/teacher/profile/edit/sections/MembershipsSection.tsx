// @/app/components/sections/MembershipsSection.tsx
import { useFormContext, useFieldArray } from 'react-hook-form';
import ArrayField from '../components/ArrayField';

interface MembershipsSectionProps {
  onSave: () => void;
  saving: boolean;
}

export default function MembershipsSection({ onSave, saving }: MembershipsSectionProps) {
  const { register, control, formState: { errors } } = useFormContext();
  
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'section10_memberships'
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary">
          Professional Memberships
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
        title="Memberships"
        fields={fields}
        onAdd={() => append({
          organizationName: '',
          membershipId: '',
          membershipType: 'Annual',
          yearJoined: new Date().getFullYear(),
          validTill: undefined
        })}
        onRemove={remove}
        renderItem={(field, index) => (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Organization Name *</label>
              <input
                {...register(`section10_memberships.${index}.organizationName`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Membership ID</label>
              <input
                {...register(`section10_memberships.${index}.membershipId`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Membership Type *</label>
              <select
                {...register(`section10_memberships.${index}.membershipType`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              >
                <option value="Lifetime">Lifetime</option>
                <option value="Annual">Annual</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Year Joined *</label>
              <input
                type="number"
                min="1950"
                max={new Date().getFullYear()}
                {...register(`section10_memberships.${index}.yearJoined`, { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Valid Till</label>
              <input
                type="number"
                min="2000"
                {...register(`section10_memberships.${index}.validTill`, { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="Optional year"
              />
            </div>
          </div>
        )}
        emptyMessage="No memberships added yet"
      />
    </div>
  );
}