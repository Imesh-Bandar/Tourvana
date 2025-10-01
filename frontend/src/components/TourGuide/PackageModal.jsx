import React, { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const PackageModal = ({ isOpen, onClose, onSave, package: selectedPackage, isEditing }) => {
  const [formData, setFormData] = useState({
    package_name: '',
    description: '',
    destination: '',
    tour_type: 'cultural',
    difficulty_level: 'easy',
    price_per_person: '',
    duration: {
      days: '',
      nights: ''
    },
    max_group_size: '',
    min_group_size: '',
    languages_offered: ['English'],
    transportation_included: false,
    accommodation_included: false,
    meals_included: false,
    equipment_provided: [],
    what_to_bring: [],
    itinerary: [],
    inclusions: [],
    exclusions: [],
    cancellation_policy: '',
    is_active: true,
    is_featured: false
  });

  const [currentDay, setCurrentDay] = useState({
    day: 1,
    title: '',
    description: '',
    activities: [],
    meals: [],
    accommodation: ''
  });

  useEffect(() => {
    if (isEditing && selectedPackage) {
      setFormData({
        package_name: selectedPackage.package_name || '',
        description: selectedPackage.description || '',
        destination: selectedPackage.destination || '',
        tour_type: selectedPackage.tour_type || 'cultural',
        difficulty_level: selectedPackage.difficulty_level || 'easy',
        price_per_person: selectedPackage.price_per_person || '',
        duration: {
          days: selectedPackage.duration?.days || '',
          nights: selectedPackage.duration?.nights || ''
        },
        max_group_size: selectedPackage.max_group_size || '',
        min_group_size: selectedPackage.min_group_size || '',
        languages_offered: selectedPackage.languages_offered || ['English'],
        transportation_included: selectedPackage.transportation_included || false,
        accommodation_included: selectedPackage.accommodation_included || false,
        meals_included: selectedPackage.meals_included || false,
        equipment_provided: selectedPackage.equipment_provided || [],
        what_to_bring: selectedPackage.what_to_bring || [],
        itinerary: selectedPackage.itinerary || [],
        inclusions: selectedPackage.inclusions || [],
        exclusions: selectedPackage.exclusions || [],
        cancellation_policy: selectedPackage.cancellation_policy || '',
        is_active: selectedPackage.is_active !== undefined ? selectedPackage.is_active : true,
        is_featured: selectedPackage.is_featured || false
      });
    } else {
      // Reset form for new package
      setFormData({
        package_name: '',
        description: '',
        destination: '',
        tour_type: 'cultural',
        difficulty_level: 'easy',
        price_per_person: '',
        duration: {
          days: '',
          nights: ''
        },
        max_group_size: '',
        min_group_size: '',
        languages_offered: ['English'],
        transportation_included: false,
        accommodation_included: false,
        meals_included: false,
        equipment_provided: [],
        what_to_bring: [],
        itinerary: [],
        inclusions: [],
        exclusions: [],
        cancellation_policy: '',
        is_active: true,
        is_featured: false
      });
    }
  }, [isEditing, selectedPackage, isOpen]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleArrayInput = (field, value) => {
    if (value.trim()) {
      setFormData(prev => ({
        ...prev,
        [field]: [...prev[field], value.trim()]
      }));
    }
  };

  const removeArrayItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const addItineraryDay = () => {
    if (currentDay.title && currentDay.description) {
      setFormData(prev => ({
        ...prev,
        itinerary: [...prev.itinerary, { ...currentDay }]
      }));
      setCurrentDay({
        day: currentDay.day + 1,
        title: '',
        description: '',
        activities: [],
        meals: [],
        accommodation: ''
      });
    }
  };

  const removeItineraryDay = (index) => {
    setFormData(prev => ({
      ...prev,
      itinerary: prev.itinerary.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.package_name || !formData.description || !formData.destination || !formData.price_per_person) {
      alert('Please fill in all required fields');
      return;
    }

    onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold">
            {isEditing ? 'Edit Package' : 'Create New Package'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Package Name *
              </label>
              <input
                type="text"
                name="package_name"
                value={formData.package_name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destination *
              </label>
              <input
                type="text"
                name="destination"
                value={formData.destination}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tour Type
              </label>
              <select
                name="tour_type"
                value={formData.tour_type}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty Level
              </label>
              <select
                name="difficulty_level"
                value={formData.difficulty_level}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="challenging">Challenging</option>
                <option value="extreme">Extreme</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price per Person ($) *
              </label>
              <input
                type="number"
                name="price_per_person"
                value={formData.price_per_person}
                onChange={handleInputChange}
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Days
                </label>
                <input
                  type="number"
                  name="duration.days"
                  value={formData.duration.days}
                  onChange={handleInputChange}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nights
                </label>
                <input
                  type="number"
                  name="duration.nights"
                  value={formData.duration.nights}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              required
            />
          </div>

          {/* Group Size */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Group Size
              </label>
              <input
                type="number"
                name="min_group_size"
                value={formData.min_group_size}
                onChange={handleInputChange}
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Maximum Group Size
              </label>
              <input
                type="number"
                name="max_group_size"
                value={formData.max_group_size}
                onChange={handleInputChange}
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Inclusions */}
          <div className="grid grid-cols-3 gap-6">
            <div className="flex items-center">
              <input
                type="checkbox"
                name="transportation_included"
                checked={formData.transportation_included}
                onChange={handleInputChange}
                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-900">
                Transportation Included
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                name="accommodation_included"
                checked={formData.accommodation_included}
                onChange={handleInputChange}
                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-900">
                Accommodation Included
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                name="meals_included"
                checked={formData.meals_included}
                onChange={handleInputChange}
                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-900">
                Meals Included
              </label>
            </div>
          </div>

          {/* Status */}
          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-center">
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleInputChange}
                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-900">
                Active Package
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                name="is_featured"
                checked={formData.is_featured}
                onChange={handleInputChange}
                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-900">
                Featured Package
              </label>
            </div>
          </div>

          {/* Cancellation Policy */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cancellation Policy
            </label>
            <textarea
              name="cancellation_policy"
              value={formData.cancellation_policy}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Describe your cancellation policy..."
            />
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
            >
              {isEditing ? 'Update Package' : 'Create Package'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PackageModal;