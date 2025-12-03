import { useFormContext } from 'react-hook-form';
import { LucideUpload, LucideImage } from 'lucide-react';

interface BasicInfoSectionProps {
  onSave: () => void;
  onPhotoUpload: (file: File) => void;
  uploadingPhoto: boolean;
  saving: boolean;
}

export default function BasicInfoSection({ onSave, onPhotoUpload, uploadingPhoto, saving }: BasicInfoSectionProps) {
  const { register, formState: { errors }, watch, setValue } = useFormContext();
  
  const photoUrl = watch('section1_basicProfile.photographUrl');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onPhotoUpload(file);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary">
          Basic Information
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
      
      {/* Photo Upload */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative w-32 h-32 mb-4">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt="Profile"
              className="w-full h-full rounded-full object-cover border-4 border-white shadow-lg"
            />
          ) : (
            <div className="w-full h-full rounded-full bg-bg-secondary flex items-center justify-center border-4 border-white shadow-lg">
              <LucideImage className="w-12 h-12 text-text-tertiary" />
            </div>
          )}
        </div>
        <label className="cursor-pointer">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={uploadingPhoto}
          />
          <div className="flex items-center gap-2 px-4 py-2 bg-bg-secondary hover:bg-bg-elevated rounded-lg transition-colors">
            <LucideUpload className="w-4 h-4" />
            {uploadingPhoto ? 'Uploading...' : photoUrl ? 'Change Photo' : 'Upload Photo'}
          </div>
        </label>
        <p className="text-sm text-text-tertiary mt-2">
          JPG, PNG or GIF • Max 5MB
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Full Name *
          </label>
          <input
            {...register('section1_basicProfile.fullName')}
            className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Enter your full name"
          />
          {errors.section1_basicProfile?.fullName && (
            <p className="mt-1 text-sm text-error">
              {errors.section1_basicProfile.fullName.message as string}
            </p>
          )}
        </div>

        {/* Gender */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Gender *
          </label>
          <select
            {...register('section1_basicProfile.gender')}
            className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          {errors.section1_basicProfile?.gender && (
            <p className="mt-1 text-sm text-error">
              {errors.section1_basicProfile.gender.message as string}
            </p>
          )}
        </div>

        {/* Date of Birth */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Date of Birth *
          </label>
          <input
            type="date"
            {...register('section1_basicProfile.dateOfBirth', { valueAsDate: true })}
            className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          {errors.section1_basicProfile?.dateOfBirth && (
            <p className="mt-1 text-sm text-error">
              {errors.section1_basicProfile.dateOfBirth.message as string}
            </p>
          )}
        </div>

        {/* Mobile Number */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Mobile Number *
          </label>
          <input
            {...register('section1_basicProfile.contactMobile')}
            className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="10-digit mobile number"
          />
          {errors.section1_basicProfile?.contactMobile && (
            <p className="mt-1 text-sm text-error">
              {errors.section1_basicProfile.contactMobile.message as string}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Email Address *
          </label>
          <input
            type="email"
            {...register('section1_basicProfile.contactEmail')}
            className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="user@example.com"
          />
          {errors.section1_basicProfile?.contactEmail && (
            <p className="mt-1 text-sm text-error">
              {errors.section1_basicProfile.contactEmail.message as string}
            </p>
          )}
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Address *
          </label>
          <textarea
            {...register('section1_basicProfile.address')}
            rows={3}
            className="w-full px-4 py-3 border border-border rounded-lg bg-bg-secondary text-text-primary focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Enter your complete address"
          />
          {errors.section1_basicProfile?.address && (
            <p className="mt-1 text-sm text-error">
              {errors.section1_basicProfile.address.message as string}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}