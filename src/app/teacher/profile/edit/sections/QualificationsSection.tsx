// @/app/components/sections/QualificationsSection.tsx
import { useState } from 'react';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { LucidePlus, LucideTrash2, LucideUpload } from 'lucide-react';

interface QualificationsSectionProps {
  onSave: () => void;
  saving: boolean;
}

// Certificate Upload Component
function CertificateUpload({ 
  index, 
  onUploadComplete 
}: { 
  index: number; 
  onUploadComplete: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.includes('pdf') && !file.type.includes('image')) {
      alert('Please upload PDF or image files only (PDF, JPG, PNG, GIF, WebP)');
      return;
    }
    
    // Validate file size
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }
    
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'certificate');
    
    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      if (response.ok) {
        onUploadComplete(result.data.url);
        alert('Certificate uploaded successfully!');
      } else {
        throw new Error(result.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload certificate. Please try again.');
    } finally {
      setUploading(false);
    }
  };
  
  return (
    <div>
      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.gif,.webp"
        onChange={handleFileChange}
        className="hidden"
        id={`cert-upload-${index}`}
        disabled={uploading}
      />
      <label
        htmlFor={`cert-upload-${index}`}
        className={`flex items-center gap-2 px-3 py-2 text-sm rounded cursor-pointer transition-colors ${
          uploading 
            ? 'bg-bg-secondary text-text-tertiary cursor-not-allowed' 
            : 'bg-bg-elevated hover:bg-border text-text-primary'
        }`}
      >
        <LucideUpload className="w-4 h-4" />
        {uploading ? 'Uploading...' : 'Upload Certificate'}
      </label>
    </div>
  );
}

// Main Qualifications Section Component
export default function QualificationsSection({ onSave, saving }: QualificationsSectionProps) {
  const { register, control, formState: { errors }, setValue } = useFormContext();
  
  const { fields: certificationFields, append: appendCertification, remove: removeCertification } = useFieldArray({
    control,
    name: 'section3_qualifications.certifications'
  });

  const handleCertificateUpload = (index: number, url: string) => {
    setValue(`section3_qualifications.certifications.${index}.certificateUrl`, url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary">
          Educational Qualifications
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
      
      {/* Undergraduate */}
      <div className="bg-bg-secondary p-6 rounded-xl mb-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Undergraduate (UG)</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Degree *
            </label>
            <input
              {...register('section3_qualifications.ug.degree')}
              className="w-full px-4 py-3 border border-border rounded-lg bg-bg-elevated text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., B.Tech, B.E., B.Sc."
            />
            {errors.section3_qualifications?.ug?.degree && (
              <p className="mt-1 text-sm text-error">
                {errors.section3_qualifications.ug.degree.message as string}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Specialization *
            </label>
            <input
              {...register('section3_qualifications.ug.specialization')}
              className="w-full px-4 py-3 border border-border rounded-lg bg-bg-elevated text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., Computer Science"
            />
            {errors.section3_qualifications?.ug?.specialization && (
              <p className="mt-1 text-sm text-error">
                {errors.section3_qualifications.ug.specialization.message as string}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Institution *
            </label>
            <input
              {...register('section3_qualifications.ug.institution')}
              className="w-full px-4 py-3 border border-border rounded-lg bg-bg-elevated text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="University/College name"
            />
            {errors.section3_qualifications?.ug?.institution && (
              <p className="mt-1 text-sm text-error">
                {errors.section3_qualifications.ug.institution.message as string}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Year of Completion *
            </label>
            <input
              type="number"
              min="1950"
              max={new Date().getFullYear()}
              {...register('section3_qualifications.ug.year', { valueAsNumber: true })}
              className="w-full px-4 py-3 border border-border rounded-lg bg-bg-elevated text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="YYYY"
            />
            {errors.section3_qualifications?.ug?.year && (
              <p className="mt-1 text-sm text-error">
                {errors.section3_qualifications.ug.year.message as string}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Postgraduate */}
      <div className="bg-bg-secondary p-6 rounded-xl mb-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Postgraduate (PG)</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Degree *
            </label>
            <input
              {...register('section3_qualifications.pg.degree')}
              className="w-full px-4 py-3 border border-border rounded-lg bg-bg-elevated text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., M.Tech, M.E., M.Sc., MBA"
            />
            {errors.section3_qualifications?.pg?.degree && (
              <p className="mt-1 text-sm text-error">
                {errors.section3_qualifications.pg.degree.message as string}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Specialization *
            </label>
            <input
              {...register('section3_qualifications.pg.specialization')}
              className="w-full px-4 py-3 border border-border rounded-lg bg-bg-elevated text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., Data Science, VLSI Design"
            />
            {errors.section3_qualifications?.pg?.specialization && (
              <p className="mt-1 text-sm text-error">
                {errors.section3_qualifications.pg.specialization.message as string}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Institution *
            </label>
            <input
              {...register('section3_qualifications.pg.institution')}
              className="w-full px-4 py-3 border border-border rounded-lg bg-bg-elevated text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="University/College name"
            />
            {errors.section3_qualifications?.pg?.institution && (
              <p className="mt-1 text-sm text-error">
                {errors.section3_qualifications.pg.institution.message as string}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Year of Completion *
            </label>
            <input
              type="number"
              min="1950"
              max={new Date().getFullYear()}
              {...register('section3_qualifications.pg.year', { valueAsNumber: true })}
              className="w-full px-4 py-3 border border-border rounded-lg bg-bg-elevated text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="YYYY"
            />
            {errors.section3_qualifications?.pg?.year && (
              <p className="mt-1 text-sm text-error">
                {errors.section3_qualifications.pg.year.message as string}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* PhD (Optional) */}
      <div className="bg-bg-secondary p-6 rounded-xl mb-8">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Doctoral Studies (PhD) [Optional]</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Thesis Title
            </label>
            <input
              {...register('section3_qualifications.phd.thesisTitle')}
              className="w-full px-4 py-3 border border-border rounded-lg bg-bg-elevated text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="PhD thesis title"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              University
            </label>
            <input
              {...register('section3_qualifications.phd.university')}
              className="w-full px-4 py-3 border border-border rounded-lg bg-bg-elevated text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="University name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Year of Award
            </label>
            <input
              type="number"
              min="1950"
              max={new Date().getFullYear()}
              {...register('section3_qualifications.phd.yearOfAward', { valueAsNumber: true })}
              className="w-full px-4 py-3 border border-border rounded-lg bg-bg-elevated text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="YYYY"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Status
            </label>
            <select
              {...register('section3_qualifications.phd.status')}
              className="w-full px-4 py-3 border border-border rounded-lg bg-bg-elevated text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Select status</option>
              <option value="Awarded">Awarded</option>
              <option value="Pursuing">Pursuing</option>
              <option value="Submitted">Submitted</option>
            </select>
          </div>
        </div>
      </div>

      {/* Certifications */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-text-primary">Certifications</h3>
          <button
            type="button"
            onClick={() => appendCertification({
              courseName: '',
              platform: '',
              year: new Date().getFullYear(),
              certificateUrl: ''
            })}
            className="flex items-center gap-2 text-primary-600 hover:text-primary-700 text-sm"
          >
            <LucidePlus className="w-4 h-4" />
            Add Certification
          </button>
        </div>
        
        <div className="space-y-4">
          {certificationFields.map((field, index) => (
            <div key={field.id} className="bg-bg-secondary p-4 rounded-lg">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-medium text-text-primary">Certification {index + 1}</h4>
                <button
                  type="button"
                  onClick={() => removeCertification(index)}
                  className="text-error hover:text-red-700"
                >
                  <LucideTrash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-text-secondary mb-2">Course Name *</label>
                  <input
                    {...register(`section3_qualifications.certifications.${index}.courseName`)}
                    className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                    placeholder="e.g., Machine Learning, React Development"
                  />
                  {errors.section3_qualifications?.certifications?.[index]?.courseName && (
                    <p className="mt-1 text-sm text-error">
                      Course name is required
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm text-text-secondary mb-2">Platform *</label>
                  <input
                    {...register(`section3_qualifications.certifications.${index}.platform`)}
                    className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                    placeholder="e.g., Coursera, edX, Udemy"
                  />
                  {errors.section3_qualifications?.certifications?.[index]?.platform && (
                    <p className="mt-1 text-sm text-error">
                      Platform is required
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm text-text-secondary mb-2">Year *</label>
                  <input
                    type="number"
                    min="2000"
                    max={new Date().getFullYear()}
                    {...register(`section3_qualifications.certifications.${index}.year`, { valueAsNumber: true })}
                    className="w-full px-3 py-2 border border-border rounded bg-bg-elevated"
                    placeholder="YYYY"
                  />
                  {errors.section3_qualifications?.certifications?.[index]?.year && (
                    <p className="mt-1 text-sm text-error">
                      Valid year is required
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm text-text-secondary mb-2">Certificate</label>
                  <CertificateUpload 
                    index={index} 
                    onUploadComplete={(url) => handleCertificateUpload(index, url)} 
                  />
                  {errors.section3_qualifications?.certifications?.[index]?.certificateUrl && (
                    <p className="mt-1 text-sm text-error">
                      Failed to upload certificate
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {certificationFields.length === 0 && (
            <div className="text-center py-8 text-text-tertiary bg-bg-secondary rounded-lg">
              No certifications added yet. Click "Add Certification" to add one.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}