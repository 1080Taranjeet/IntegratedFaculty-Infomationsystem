// @/app/components/sections/ArrayField.tsx
import { LucidePlus, LucideTrash2 } from 'lucide-react';
import { FieldArrayWithId, UseFieldArrayRemove } from 'react-hook-form';

interface ArrayFieldProps {
  title: string;
  fields: FieldArrayWithId[];
  onAdd: () => void;
  onRemove: UseFieldArrayRemove;
  renderItem: (field: FieldArrayWithId, index: number) => React.ReactNode;
  emptyMessage?: string;
}

export default function ArrayField({
  title,
  fields,
  onAdd,
  onRemove,
  renderItem,
  emptyMessage = "No items added yet"
}: ArrayFieldProps) {
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
        <button
          type="button"
          onClick={onAdd}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-700 text-sm"
        >
          <LucidePlus className="w-4 h-4" />
          Add Item
        </button>
      </div>
      
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div key={field.id} className="bg-bg-secondary p-4 rounded-lg">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-medium text-text-primary">
                {title} {index + 1}
              </h4>
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="text-error hover:text-red-700"
              >
                <LucideTrash2 className="w-4 h-4" />
              </button>
            </div>
            {renderItem(field, index)}
          </div>
        ))}
        
        {fields.length === 0 && (
          <div className="text-center py-8 text-text-tertiary">
            {emptyMessage}
          </div>
        )}
      </div>
    </div>
  );
}