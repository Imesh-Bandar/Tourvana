import React, { useState, useEffect } from 'react';
import { 
  XMarkIcon,  XMarkIcon,
  PlusIcon,
  MinusIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';eact/24/outline';

const PackageModal = ({ isOpen, onClose, onSave, package: packageData, isEditing }) => {Open, onClose, onSave, package: packageData, isEditing }) => {
  const defaultPackage = {
    package_name: '',
    description: '',: '',
    destination: '',: '',
    tour_type: 'cultural',cultural',
    duration: {ration: {
      days: 1,
      nights: 0
    },
    price_per_person: 0,
    min_group_size: 1,
    max_group_size: 10,
    difficulty_level: 'moderate',rate',
    languages_offered: ['English'], ['English'],
    transportation_included: false,_included: false,
    accommodation_included: false,ncluded: false,
    meals_included: false, false,
    cancellation_policy: 'Standard cancellation policy applies',andard cancellation policy applies',
    special_requirements: '',ents: '',
    is_active: true
  };

  const [formData, setFormData] = useState(defaultPackage);ltPackage);
  const [errors, setErrors] = useState({});rors, setErrors] = useState({});

  useEffect(() => {
    if (isEditing && packageData) {& packageData) {
      setFormData(packageData);ata(packageData);
    } else {
      setFormData(defaultPackage); setFormData(defaultPackage);
    }    }
  }, [isEditing, packageData, isOpen]);ckageData, isOpen]);

  const handleChange = (e) => {e = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'number' ? Number(value) : valuealue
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
      ...prev,prev,
      languages_offered: languagesges_offered: languages
    }));
  };

  const validateForm = () => {) => {
    const newErrors = {};;
    
    if (!formData.package_name) newErrors.package_name = 'Package name is required';ewErrors.package_name = 'Package name is required';
    if (!formData.description) newErrors.description = 'Description is required';) newErrors.description = 'Description is required';
    if (!formData.destination) newErrors.destination = 'Destination is required';estination) newErrors.destination = 'Destination is required';
    if (formData.price_per_person <= 0) newErrors.price_per_person = 'Price must be greater than 0';ice_per_person <= 0) newErrors.price_per_person = 'Price must be greater than 0';
    if (formData.duration.days < 1) newErrors.duration_days = 'Duration must be at least 1 day';ation.days < 1) newErrors.duration_days = 'Duration must be at least 1 day';
    if (formData.min_group_size < 1) newErrors.min_group_size = 'Minimum group size must be at least 1';rmData.min_group_size < 1) newErrors.min_group_size = 'Minimum group size must be at least 1';
    if (formData.max_group_size < formData.min_group_size) {size < formData.min_group_size) {
      newErrors.max_group_size = 'Maximum group size must be greater than or equal to minimum group size';ize = 'Maximum group size must be greater than or equal to minimum group size';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;rs).length === 0;
  };

  const handleSubmit = (e) => { (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSave(formData);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">y-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">  <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b">justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold">
            {isEditing ? 'Edit Package' : 'Create New Package'}it Package' : 'Create New Package'}
          </h2>
          <button 
            onClick={onClose}se}
            className="text-gray-500 hover:text-gray-700""
          > >
            <XMarkIcon className="w-6 h-6" />  <XMarkIcon className="w-6 h-6" />
          </button>button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">space-y-6">
          {/* Basic Information */}{/* Basic Information */}
          <div className="space-y-4">     <div className="space-y-4">
            <h3 className="font-semibold text-lg">Basic Information</h3>        <h3 className="font-semibold text-lg">Basic Information</h3>
                        
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">d:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name="block text-sm font-medium text-gray-700 mb-1">
                  Package Name *  Package Name *
                </label>
                <input      <input
                  type="text"             type="text"
                  name="package_name"              name="package_name"
                  value={formData.package_name}                  value={formData.package_name}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md ${e={`w-full px-3 py-2 border rounded-md ${
                    errors.package_name ? 'border-red-500' : 'border-gray-300'      errors.package_name ? 'border-red-500' : 'border-gray-300'
                  }`}
                />        />
                {errors.package_name && (            {errors.package_name && (
                  <p className="text-red-500 text-xs mt-1">{errors.package_name}</p>                  <p className="text-red-500 text-xs mt-1">{errors.package_name}</p>
                )}
              </div>

              <div>iv>
                <label className="block text-sm font-medium text-gray-700 mb-1">um text-gray-700 mb-1">
                  Destination *        Destination *
                </label>el>
                <input
                  type="text"type="text"
                  name="destination"destination"
                  value={formData.destination}={formData.destination}
                  onChange={handleChange}onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md ${me={`w-full px-3 py-2 border rounded-md ${
                    errors.destination ? 'border-red-500' : 'border-gray-300'           errors.destination ? 'border-red-500' : 'border-gray-300'
                  }`}             }`}
                />            />
                {errors.destination && (                {errors.destination && (
                  <p className="text-red-500 text-xs mt-1">{errors.destination}</p>500 text-xs mt-1">{errors.destination}</p>
                )}
              </div></div>
            </div>

            <div>        <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea          <textarea
                name="description"on"
                value={formData.description}
                onChange={handleChange}
                rows="3"   rows="3"
                className={`w-full px-3 py-2 border rounded-md ${           className={`w-full px-3 py-2 border rounded-md ${
                  errors.description ? 'border-red-500' : 'border-gray-300'                  errors.description ? 'border-red-500' : 'border-gray-300'
                }`}
              ></textarea>          ></textarea>
              {errors.description && (              {errors.description && (
                <p className="text-red-500 text-xs mt-1">{errors.description}</p>e="text-red-500 text-xs mt-1">{errors.description}</p>
              )}              )}
            </div>  </div>
          </div>

          {/* Tour Details */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Tour Details</h3>/h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ray-700 mb-1">
                  Tour Type *       Tour Type *
                </label>
                <selectlect
                  name="tour_type"    name="tour_type"
                  value={formData.tour_type}                  value={formData.tour_type}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md" px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="adventure">Adventure</option> <option value="adventure">Adventure</option>
                  <option value="cultural">Cultural</option>
                  <option value="historical">Historical</option>e="historical">Historical</option>
                  <option value="nature">Nature</option>ion value="nature">Nature</option>
                  <option value="city">City</option>ption value="city">City</option>
                  <option value="food">Food</option>alue="food">Food</option>
                  <option value="photography">Photography</option>otography">Photography</option>
                  <option value="custom">Custom</option>om</option>
                </select>
              </div>

              <div>iv>
                <label className="block text-sm font-medium text-gray-700 mb-1">abel className="block text-sm font-medium text-gray-700 mb-1">
                  Duration (Days) *                  Duration (Days) *
                </label>/label>
                <input
                  type="number"r"
                  name="duration.days"="duration.days"
                  value={formData.duration.days}lue={formData.duration.days}
                  onChange={handleChange}{handleChange}
                  min="1"
                  className={`w-full px-3 py-2 border rounded-md ${-2 border rounded-md ${
                    errors.duration_days ? 'border-red-500' : 'border-gray-300'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.duration_days && ({errors.duration_days && (
                  <p className="text-red-500 text-xs mt-1">{errors.duration_days}</p><p className="text-red-500 text-xs mt-1">{errors.duration_days}</p>
                )}                )}
              </div>iv>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1"> className="block text-sm font-medium text-gray-700 mb-1">
                  Duration (Nights)ation (Nights)
                </label>
                <input
                  type="number"
                  name="duration.nights"
                  value={formData.duration.nights}   value={formData.duration.nights}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"ay-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">edium text-gray-700 mb-1">
                  Price per Person ($) * per Person ($) *
                </label>label>
                <input                <input
                  type="number" type="number"
                  name="price_per_person"
                  value={formData.price_per_person}a.price_per_person}
                  onChange={handleChange}ange={handleChange}
                  min="0"="0"
                  step="0.01"
                  className={`w-full px-3 py-2 border rounded-md ${rder rounded-md ${
                    errors.price_per_person ? 'border-red-500' : 'border-gray-300'? 'border-red-500' : 'border-gray-300'
                  }`}
                /> />
                {errors.price_per_person && (
                  <p className="text-red-500 text-xs mt-1">{errors.price_per_person}</p>>{errors.price_per_person}</p>
                )}
              </div>

              <div>>
                <label className="block text-sm font-medium text-gray-700 mb-1">                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Group Size * Min Group Size *
                </label>
                <input
                  type="number"="number"
                  name="min_group_size"me="min_group_size"
                  value={formData.min_group_size}Data.min_group_size}
                  onChange={handleChange}e}
                  min="1"
                  className={`w-full px-3 py-2 border rounded-md ${-2 border rounded-md ${
                    errors.min_group_size ? 'border-red-500' : 'border-gray-300'ors.min_group_size ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.min_group_size && (min_group_size && (
                  <p className="text-red-500 text-xs mt-1">{errors.min_group_size}</p>  <p className="text-red-500 text-xs mt-1">{errors.min_group_size}</p>
                )}
              </div>              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Group Size *Group Size *
                </label>
                <input
                  type="number"
                  name="max_group_size""
                  value={formData.max_group_size}}
                  onChange={handleChange}
                  min="1"
                  className={`w-full px-3 py-2 border rounded-md ${
                    errors.max_group_size ? 'border-red-500' : 'border-gray-300'  errors.max_group_size ? 'border-red-500' : 'border-gray-300'
                  }`}}
                />
                {errors.max_group_size && (
                  <p className="text-red-500 text-xs mt-1">{errors.max_group_size}</p>ssName="text-red-500 text-xs mt-1">{errors.max_group_size}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">id-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">assName="block text-sm font-medium text-gray-700 mb-1">
                  Difficulty Level
                </label>label>
                <selectect
                  name="difficulty_level"name="difficulty_level"
                  value={formData.difficulty_level}  value={formData.difficulty_level}
                  onChange={handleChange}                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"w-full px-3 py-2 border border-gray-300 rounded-md"
                > >
                  <option value="easy">Easy</option>
                  <option value="moderate">Moderate</option>alue="moderate">Moderate</option>
                  <option value="challenging">Challenging</option>ption value="challenging">Challenging</option>
                  <option value="extreme">Extreme</option>tion value="extreme">Extreme</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Languages Offered (comma-separated)uages Offered (comma-separated)
                </label>  </label>
                <input<input
                  type="text"                  type="text"
                  value={formData.languages_offered.join(', ')}mData.languages_offered.join(', ')}
                  onChange={handleLanguageChange}
                  placeholder="English, Spanish, French..." placeholder="English, Spanish, French..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"d"
                />
              </div>
            </div>
          </div>

          {/* Inclusions */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Inclusions</h3>me="font-semibold text-lg">Inclusions</h3>
            
            <div className="flex flex-wrap gap-4"> className="flex flex-wrap gap-4">
              <div className="flex items-center"> className="flex items-center">
                <inputinput
                  type="checkbox"
                  id="transportation_included"on_included"
                  name="transportation_included"="transportation_included"
                  checked={formData.transportation_included}ecked={formData.transportation_included}
                  onChange={handleChange}andleChange}
                  className="h-4 w-4 text-orange-600 border-gray-300 rounded"text-orange-600 border-gray-300 rounded"
                />
                <label htmlFor="transportation_included" className="ml-2 text-sm text-gray-700">on_included" className="ml-2 text-sm text-gray-700">
                  Transportation Includedportation Included
                </label>
              </div>div>
              
              <div className="flex items-center">iv className="flex items-center">
                <input                <input
                  type="checkbox"kbox"
                  id="accommodation_included"
                  name="accommodation_included"
                  checked={formData.accommodation_included}ecked={formData.accommodation_included}
                  onChange={handleChange}dleChange}
                  className="h-4 w-4 text-orange-600 border-gray-300 rounded"ge-600 border-gray-300 rounded"
                />
                <label htmlFor="accommodation_included" className="ml-2 text-sm text-gray-700">n_included" className="ml-2 text-sm text-gray-700">
                  Accommodation Included
                </label></label>
              </div>
              
              <div className="flex items-center">ssName="flex items-center">
                <inputnput
                  type="checkbox"
                  id="meals_included"="meals_included"
                  name="meals_included"ncluded"
                  checked={formData.meals_included}luded}
                  onChange={handleChange}
                  className="h-4 w-4 text-orange-600 border-gray-300 rounded"ange-600 border-gray-300 rounded"
                />
                <label htmlFor="meals_included" className="ml-2 text-sm text-gray-700"><label htmlFor="meals_included" className="ml-2 text-sm text-gray-700">
                  Meals Included
                </label>
              </div>
            </div>
          </div>

          {/* Additional Details */}s */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Additional Details</h3>>Additional Details</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">abel className="block text-sm font-medium text-gray-700 mb-1">
                Cancellation Policy
              </label>
              <textareaa
                name="cancellation_policy"me="cancellation_policy"
                value={formData.cancellation_policy}value={formData.cancellation_policy}
                onChange={handleChange}                onChange={handleChange}
                rows="2"
                className="w-full px-3 py-2 border border-gray-300 rounded-md" border-gray-300 rounded-md"
              ></textarea>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">m font-medium text-gray-700 mb-1">
                Special Requirements
              </label>
              <textareaextarea
                name="special_requirements"
                value={formData.special_requirements}a.special_requirements}
                onChange={handleChange}ge={handleChange}
                rows="2"ws="2"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"der border-gray-300 rounded-md"
              ></textarea>tarea>
            </div>

            <div className="flex items-center">>
              <input
                type="checkbox"
                id="is_active"id="is_active"
                name="is_active"
                checked={formData.is_active}a.is_active}
                onChange={handleChange}ge={handleChange}
                className="h-4 w-4 text-orange-600 border-gray-300 rounded"assName="h-4 w-4 text-orange-600 border-gray-300 rounded"
              />
              <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">              <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
                Package is Active (visible to tourists)sible to tourists)
              </label>/label>
            </div>
          </div>

          {/* Images - Placeholder for future implementation */}- Placeholder for future implementation */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Package Images</h3>Package Images</h3>
            
            <div className="border-2 border-dashed border-gray-300 rounded-md p-6 flex flex-col items-center justify-center">Name="border-2 border-dashed border-gray-300 rounded-md p-6 flex flex-col items-center justify-center">
              <PhotoIcon className="w-12 h-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-500">
                Upload images feature will be available soon  Upload images feature will be available soon
              </p>p>
            </div>            </div>
          </div>

          {/* Submit buttons */}t buttons */}
          <div className="flex justify-end gap-2 pt-4 border-t">lex justify-end gap-2 pt-4 border-t">
            <button
              type="button"
              onClick={onClose} onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"ame="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancell
            </button>
            <button
              type="submit" type="submit"
              className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600"nded-md hover:bg-orange-600"
            >
              {isEditing ? 'Update Package' : 'Create Package'}sEditing ? 'Update Package' : 'Create Package'}
            </button>utton>
          </div>div>
        </form>form>
      </div>  </div>
    </div>  </div>
  );  );
};


export default PackageModal;
 