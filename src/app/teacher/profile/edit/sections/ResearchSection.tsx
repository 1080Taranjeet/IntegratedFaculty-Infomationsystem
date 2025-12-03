// @/app/components/sections/ResearchSection.tsx
import { useFormContext, useFieldArray } from 'react-hook-form';
import ArrayField from '../components/ArrayField';

interface ResearchSectionProps {
  onSave: () => void;
  saving: boolean;
}

export default function ResearchSection({ onSave, saving }: ResearchSectionProps) {
  const { register, control, formState: { errors } } = useFormContext();
  
  const { fields: publicationFields, append: appendPublication, remove: removePublication } = useFieldArray({
    control,
    name: 'section5_research.publications'
  });
  
  const { fields: bookFields, append: appendBook, remove: removeBook } = useFieldArray({
    control,
    name: 'section5_research.books'
  });
  
  const { fields: patentFields, append: appendPatent, remove: removePatent } = useFieldArray({
    control,
    name: 'section5_research.patents'
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary">
          Research & Publications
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

      {/* Publications */}
      <ArrayField
        title="Publications"
        fields={publicationFields}
        onAdd={() => appendPublication({
          type: 'Journal',
          title: '',
          authors: '',
          journalConference: '',
          indexing: 'UGC',
          year: new Date().getFullYear(),
          doi: '',
          url: ''
        })}
        onRemove={removePublication}
        renderItem={(field, index) => (
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-text-secondary mb-2">Type *</label>
              <select
                {...register(`section5_research.publications.${index}.type`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              >
                <option value="Journal">Journal</option>
                <option value="Conference">Conference</option>
                <option value="Book Chapter">Book Chapter</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Year *</label>
              <input
                type="number"
                {...register(`section5_research.publications.${index}.year`, { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Title *</label>
              <input
                {...register(`section5_research.publications.${index}.title`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Authors *</label>
              <input
                {...register(`section5_research.publications.${index}.authors`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="e.g., John Doe, Jane Smith"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Journal/Conference *</label>
              <input
                {...register(`section5_research.publications.${index}.journalConference`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Indexing *</label>
              <select
                {...register(`section5_research.publications.${index}.indexing`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              >
                <option value="UGC">UGC</option>
                <option value="Scopus">Scopus</option>
                <option value="SCI">SCI</option>
                <option value="SCIE">SCIE</option>
                <option value="WoS">WoS</option>
                <option value="Non-Indexed">Non-Indexed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">DOI</label>
              <input
                {...register(`section5_research.publications.${index}.doi`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="Optional"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">URL</label>
              <input
                type="url"
                {...register(`section5_research.publications.${index}.url`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="Optional"
              />
            </div>
          </div>
        )}
      />

      {/* Books */}
      <ArrayField
        title="Books"
        fields={bookFields}
        onAdd={() => appendBook({
          title: '',
          authors: '',
          publisher: '',
          isbn: '',
          year: new Date().getFullYear()
        })}
        onRemove={removeBook}
        renderItem={(field, index) => (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Title *</label>
              <input
                {...register(`section5_research.books.${index}.title`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Authors *</label>
              <input
                {...register(`section5_research.books.${index}.authors`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Publisher *</label>
              <input
                {...register(`section5_research.books.${index}.publisher`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">ISBN *</label>
              <input
                {...register(`section5_research.books.${index}.isbn`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Year *</label>
              <input
                type="number"
                {...register(`section5_research.books.${index}.year`, { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
          </div>
        )}
      />

      {/* Patents */}
      <ArrayField
        title="Patents"
        fields={patentFields}
        onAdd={() => appendPatent({
          title: '',
          inventors: '',
          patentNumber: '',
          status: 'Filed',
          filingDate: new Date()
        })}
        onRemove={removePatent}
        renderItem={(field, index) => (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Title *</label>
              <input
                {...register(`section5_research.patents.${index}.title`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-text-secondary mb-2">Inventors *</label>
              <input
                {...register(`section5_research.patents.${index}.inventors`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Patent Number</label>
              <input
                {...register(`section5_research.patents.${index}.patentNumber`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Status *</label>
              <select
                {...register(`section5_research.patents.${index}.status`)}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              >
                <option value="Filed">Filed</option>
                <option value="Published">Published</option>
                <option value="Granted">Granted</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Filing Date</label>
              <input
                type="date"
                {...register(`section5_research.patents.${index}.filingDate`, { valueAsDate: true })}
                className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              />
            </div>
          </div>
        )}
      />

      {/* Research Guidance */}
      <div className="bg-bg-secondary p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Research Guidance</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-text-secondary mb-2">PhD Supervised</label>
            <input
              type="number"
              min="0"
              {...register('section5_research.researchGuidance.phdSupervised', { valueAsNumber: true })}
              className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-2">PG Supervised</label>
            <input
              type="number"
              min="0"
              {...register('section5_research.researchGuidance.pgSupervised', { valueAsNumber: true })}
              className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-2">UG Supervised</label>
            <input
              type="number"
              min="0"
              {...register('section5_research.researchGuidance.ugSupervised', { valueAsNumber: true })}
              className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
            />
          </div>
        </div>
      </div>

      {/* Citation Metrics */}
      <div className="bg-bg-secondary p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Citation Metrics</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-text-secondary mb-2">h-Index</label>
            <input
              type="number"
              min="0"
              {...register('section5_research.citationMetrics.hIndex', { valueAsNumber: true })}
              className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-2">i10-Index</label>
            <input
              type="number"
              min="0"
              {...register('section5_research.citationMetrics.i10Index', { valueAsNumber: true })}
              className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-2">Total Citations</label>
            <input
              type="number"
              min="0"
              {...register('section5_research.citationMetrics.totalCitations', { valueAsNumber: true })}
              className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-2">Google Scholar URL</label>
            <input
              type="url"
              {...register('section5_research.citationMetrics.googleScholarUrl')}
              className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
              placeholder="https://scholar.google.com/..."
            />
          </div>
        </div>
      </div>
    </div>
  );
}