// @/app/components/sections/FDPSection.tsx
import { useFormContext, useFieldArray } from 'react-hook-form';
import ArrayField from '../components/ArrayField';

interface FDPSectionProps {
  onSave: () => void;
  saving: boolean;
}

export default function FDPSection({ onSave, saving }: FDPSectionProps) {
  const { register, control, formState: { errors } } = useFormContext();
  
  const { fields: attendedFields, append: appendAttended, remove: removeAttended } = useFieldArray({
    control,
    name: 'section7_fdps.attended'
  });
  
  const { fields: conductedFields, append: appendConducted, remove: removeConducted } = useFieldArray({
    control,
    name: 'section7_fdps.conducted'
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary">
          Faculty Development Programs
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
      
      {/* Attended Programs */}
      <ArrayField
        title="Programs Attended"
        fields={attendedFields}
        onAdd={() => appendAttended({
          programName: '',
          type: 'FDP',
          organizingBody: '',
          durationDays: 1,
          fromDate: new Date(),
          toDate: new Date()
        })}
        onRemove={removeAttended}
        renderItem={(field, index) => (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Program Name *</label>
              <input
                {...register(`section7_fdps.attended.${index}.programName`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Type *</label>
              <select
                {...register(`section7_fdps.attended.${index}.type`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              >
                <option value="FDP">FDP</option>
                <option value="STTP">STTP</option>
                <option value="Workshop">Workshop</option>
                <option value="Seminar">Seminar</option>
                <option value="Conference">Conference</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Duration (Days) *</label>
              <input
                type="number"
                min="1"
                {...register(`section7_fdps.attended.${index}.durationDays`, { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Organizing Body *</label>
              <input
                {...register(`section7_fdps.attended.${index}.organizingBody`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">From Date *</label>
              <input
                type="date"
                {...register(`section7_fdps.attended.${index}.fromDate`, { valueAsDate: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">To Date *</label>
              <input
                type="date"
                {...register(`section7_fdps.attended.${index}.toDate`, { valueAsDate: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
          </div>
        )}
      />

      {/* Conducted Programs */}
      <ArrayField
        title="Programs Conducted"
        fields={conductedFields}
        onAdd={() => appendConducted({
          programName: '',
          type: 'FDP',
          role: 'Coordinator',
          organizingBody: '',
          date: new Date(),
          participantsCount: undefined
        })}
        onRemove={removeConducted}
        renderItem={(field, index) => (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Program Name *</label>
              <input
                {...register(`section7_fdps.conducted.${index}.programName`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Type *</label>
              <select
                {...register(`section7_fdps.conducted.${index}.type`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              >
                <option value="FDP">FDP</option>
                <option value="Workshop">Workshop</option>
                <option value="Seminar">Seminar</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Role *</label>
              <select
                {...register(`section7_fdps.conducted.${index}.role`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              >
                <option value="Coordinator">Coordinator</option>
                <option value="Resource Person">Resource Person</option>
                <option value="Organizer">Organizer</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Organizing Body *</label>
              <input
                {...register(`section7_fdps.conducted.${index}.organizingBody`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Date *</label>
              <input
                type="date"
                {...register(`section7_fdps.conducted.${index}.date`, { valueAsDate: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Participants Count</label>
              <input
                type="number"
                min="1"
                {...register(`section7_fdps.conducted.${index}.participantsCount`, { valueAsNumber: true })}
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