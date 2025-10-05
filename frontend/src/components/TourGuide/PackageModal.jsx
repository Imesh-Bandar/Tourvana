import React, { useState, useEffect } from 'react';
import { 
  XMarkIcon,
  PlusIcon,
  MinusIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';

const PackageModal = ({ isOpen, onClose, onSave, package: packageData, isEditing }) => {
  const defaultPackage = {
    package_name: '',
    description: '',
    destination: '',
    tour_type: 'cultural',
    duration: {
      days: 1,
      nights: 0
    },
    price_per_person: 0,
    min_group_size: 1,
    max_group_size: 10,
    difficulty_level: 'moderate',
    languages_offered: ['English'],
    transportation_included: false,
    accommodation_included: false,
    meals_included: false,
    cancellation_policy: 'Standard cancellation policy applies',
    special_requirements: '',
    is_active: true,
    images: [],
    image_file: null
  };

  const [formData, setFormData] = useState(defaultPackage);
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isEditing && packageData) {
      setFormData(packageData);
    } else {
      setFormData(defaultPackage);
    }
  }, [isEditing, packageData, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'number' ? Number(value) : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : 
               type === 'number' ? Number(value) : value
      }));
    }
  };

  const handleLanguageChange = (e) => {
    const { value } = e.target;
    const languages = value.split(',').map(lang => lang.trim()).filter(Boolean);
    setFormData(prev => ({
      ...prev,
      languages_offered: languages
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.package_name) newErrors.package_name = 'Package name is required';
    if (!formData.description) newErrors.description = 'Description is required';
    if (!formData.destination) newErrors.destination = 'Destination is required';
    if (formData.price_per_person <= 0) newErrors.price_per_person = 'Price must be greater than 0';
    if (formData.duration.days < 1) newErrors.duration_days = 'Duration must be at least 1 day';
    if (formData.min_group_size < 1) newErrors.min_group_size = 'Minimum group size must be at least 1';
    if (formData.max_group_size < formData.min_group_size) {
      newErrors.max_group_size = 'Maximum group size must be greater than or equal to minimum group size';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    // If an image file is present, upload first to get a URL
    if (formData.image_file) {
      try {
        setUploading(true);
        const token = localStorage.getItem('token');
        const form = new FormData();
        form.append('service_image', formData.image_file);

        const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:8085/api/v1');
        const res = await fetch(`${apiBase}/upload/image`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: form
        });
        const data = await res.json();
        if (res.ok && data.success && data.data?.imageUrl) {
          onSave({ ...formData, images: [data.data.imageUrl], image_file: null });
        } else {
          onSave({ ...formData, image_file: null });
        }
      } catch (err) {
        onSave({ ...formData, image_file: null });
      } finally {
        setUploading(false);
      }
    } else {
      onSave(formData);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold">
            {isEditing ? 'Edit Package' : 'Create New Package'}
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Basic Information</h3>
                        
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Package Name *
                </label>
                <input
                  type="text"
                  name="package_name"
                  value={formData.package_name}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md ${
                    errors.package_name ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.package_name && (
                  <p className="text-red-500 text-xs mt-1">{errors.package_name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Destination *
                </label>
                <input
                  type="text"
                  name="destination"
                  value={formData.destination}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md ${
                    errors.destination ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.destination && (
                  <p className="text-red-500 text-xs mt-1">{errors.destination}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                className={`w-full px-3 py-2 border rounded-md ${
                  errors.description ? 'border-red-500' : 'border-gray-300'
                }`}
              ></textarea>
              {errors.description && (
                <p className="text-red-500 text-xs mt-1">{errors.description}</p>
              )}
            </div>  
          </div>

          {/* Tour Details */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Tour Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tour Type *
                </label>
                <select
                  name="tour_type"
                  value={formData.tour_type}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="adventure">Adventure</option>
                  <option value="cultural">Cultural</option>
                  <option value="historical">Historical</option>
                  <option value="nature">Nature</option>
                  <option value="city">City</option>
                  <option value="food">Food</option>
                  <option value="photography">Photography</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration (Days) *
                </label>
                <input
                  type="number"
                  name="duration.days"
                  value={formData.duration.days}
                  onChange={handleChange}
                  min="1"
                  className={`w-full px-3 py-2 border rounded-md ${
                    errors.duration_days ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.duration_days && (
                  <p className="text-red-500 text-xs mt-1">{errors.duration_days}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration (Nights)
                </label>
                <input
                  type="number"
                  name="duration.nights"
                  value={formData.duration.nights}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price per Person ($) *
                </label>
                <input
                  type="number"
                  name="price_per_person"
                  value={formData.price_per_person}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className={`w-full px-3 py-2 border rounded-md ${
                    errors.price_per_person ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.price_per_person && (
                  <p className="text-red-500 text-xs mt-1">{errors.price_per_person}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Group Size *
                </label>
                <input
                  type="number"
                  name="min_group_size"
                  value={formData.min_group_size}
                  onChange={handleChange}
                  min="1"
                  className={`w-full px-3 py-2 border rounded-md ${
                    errors.min_group_size ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.min_group_size && (
                  <p className="text-red-500 text-xs mt-1">{errors.min_group_size}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Group Size *
                </label>
                <input
                  type="number"
                  name="max_group_size"
                  value={formData.max_group_size}
                  onChange={handleChange}
                  min="1"
                  className={`w-full px-3 py-2 border rounded-md ${
                    errors.max_group_size ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.max_group_size && (
                  <p className="text-red-500 text-xs mt-1">{errors.max_group_size}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Difficulty Level
                </label>
                <select
                  name="difficulty_level"
                  value={formData.difficulty_level}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="easy">Easy</option>
                  <option value="moderate">Moderate</option>
                  <option value="challenging">Challenging</option>
                  <option value="extreme">Extreme</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Languages Offered (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.languages_offered.join(', ')}
                  onChange={handleLanguageChange}
                  placeholder="English, Spanish, French..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
          </div>

          {/* Inclusions */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Inclusions</h3>
            
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="transportation_included"
                  name="transportation_included"
                  checked={formData.transportation_included}
                  onChange={handleChange}
                  className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                />
                <label htmlFor="transportation_included" className="ml-2 text-sm text-gray-700">
                  Transportation Included
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="accommodation_included"
                  name="accommodation_included"
                  checked={formData.accommodation_included}
                  onChange={handleChange}
                  className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                />
                <label htmlFor="accommodation_included" className="ml-2 text-sm text-gray-700">
                  Accommodation Included
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="meals_included"
                  name="meals_included"
                  checked={formData.meals_included}
                  onChange={handleChange}
                  className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                />
                <label htmlFor="meals_included" className="ml-2 text-sm text-gray-700">
                  Meals Included
                </label>
              </div>
            </div>
          </div>

          {/* Additional Details */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Additional Details</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cancellation Policy
              </label>
              <textarea
                name="cancellation_policy"
                value={formData.cancellation_policy}
                onChange={handleChange}
                rows="2"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              ></textarea>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Special Requirements
              </label>
              <textarea
                name="special_requirements"
                value={formData.special_requirements}
                onChange={handleChange}
                rows="2"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              ></textarea>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_active"
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
                className="h-4 w-4 text-orange-600 border-gray-300 rounded"
              />
              <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
                Package is Active (visible to tourists)
              </label>
            </div>
          </div>

          {/* Images */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Package Images</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Upload Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    setFormData(prev => ({ ...prev, image_file: file }));
                  }}
                  className="w-full px-3 py-2 border rounded-md"
                />
                {formData.image_file && (
                  <p className="text-xs text-gray-500 mt-1">Selected: {formData.image_file.name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL (optional)</label>
                <input
                  type="url"
                  value={formData.images?.[0] || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, images: e.target.value ? [e.target.value] : [] }))}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>
          </div>

          {/* Submit buttons */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : (isEditing ? 'Update Package' : 'Create Package')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


export default PackageModal;
