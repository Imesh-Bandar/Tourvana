import React from 'react';

const FoodProviderForm = ({ formData, handleChange, errors }) => {
  const handleCuisineTypeChange = (cuisineType) => {
    const currentCuisines = formData.food_provider?.cuisine_type || [];
    let updatedCuisines;
    
    if (currentCuisines.includes(cuisineType)) {
      updatedCuisines = currentCuisines.filter(cuisine => cuisine !== cuisineType);
    } else {
      updatedCuisines = [...currentCuisines, cuisineType];
    }
    
    handleChange({
      target: {
        name: 'food_provider.cuisine_type',
        value: updatedCuisines
      }
    });
  };

  const handleDeliveryAreaChange = (area) => {
    const currentAreas = formData.food_provider?.delivery_areas || [];
    let updatedAreas;
    
    if (currentAreas.includes(area)) {
      updatedAreas = currentAreas.filter(deliveryArea => deliveryArea !== area);
    } else {
      updatedAreas = [...currentAreas, area];
    }
    
    handleChange({
      target: {
        name: 'food_provider.delivery_areas',
        value: updatedAreas
      }
    });
  };

  const availableCuisineTypes = [
    'Sri Lankan', 'Indian', 'Chinese', 'Thai', 'Italian', 'American',
    'Japanese', 'Mediterranean', 'Mexican', 'Continental', 'Seafood', 'Vegetarian'
  ];

  const availableDeliveryAreas = [
    'Colombo', 'Galle', 'Kandy', 'Negombo', 'Nuwara Eliya', 'Anuradhapura',
    'Polonnaruwa', 'Sigiriya', 'Ella', 'Bentota', 'Hikkaduwa', 'Mirissa',
    'Unawatuna', 'Arugam Bay', 'Trincomalee', 'Jaffna'
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Food Provider Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="food_provider.business_name" className="block text-sm font-medium text-gray-700">
            Business Name *
          </label>
          <input
            id="food_provider.business_name"
            name="food_provider.business_name"
            type="text"
            className={`mt-1 block w-full px-3 py-2 border ${
              errors['food_provider.business_name'] ? 'border-red-300' : 'border-gray-300'
            } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
            placeholder="Curry House"
            value={formData.food_provider?.business_name || ''}
            onChange={handleChange}
          />
          {errors['food_provider.business_name'] && (
            <p className="mt-1 text-sm text-red-600">{errors['food_provider.business_name']}</p>
          )}
        </div>

        <div>
          <label htmlFor="food_provider.license_number" className="block text-sm font-medium text-gray-700">
            License Number *
          </label>
          <input
            id="food_provider.license_number"
            name="food_provider.license_number"
            type="text"
            className={`mt-1 block w-full px-3 py-2 border ${
              errors['food_provider.license_number'] ? 'border-red-300' : 'border-gray-300'
            } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
            placeholder="FP-2025-101"
            value={formData.food_provider?.license_number || ''}
            onChange={handleChange}
          />
          {errors['food_provider.license_number'] && (
            <p className="mt-1 text-sm text-red-600">{errors['food_provider.license_number']}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="food_provider.description" className="block text-sm font-medium text-gray-700">
          Business Description *
        </label>
        <textarea
          id="food_provider.description"
          name="food_provider.description"
          rows={4}
          className={`mt-1 block w-full px-3 py-2 border ${
            errors['food_provider.description'] ? 'border-red-300' : 'border-gray-300'
          } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
          placeholder="Describe your food business, specialties, and what makes you unique..."
          value={formData.food_provider?.description || ''}
          onChange={handleChange}
        />
        {errors['food_provider.description'] && (
          <p className="mt-1 text-sm text-red-600">{errors['food_provider.description']}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Cuisine Types * (Select all that apply)
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {availableCuisineTypes.map((cuisineType) => (
            <label key={cuisineType} className="flex items-center">
              <input
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={formData.food_provider?.cuisine_type?.includes(cuisineType) || false}
                onChange={() => handleCuisineTypeChange(cuisineType)}
              />
              <span className="ml-2 text-sm text-gray-700">{cuisineType}</span>
            </label>
          ))}
        </div>
        {errors['food_provider.cuisine_type'] && (
          <p className="mt-1 text-sm text-red-600">{errors['food_provider.cuisine_type']}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Delivery Areas * (Select all areas you serve)
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-40 overflow-y-auto border border-gray-200 rounded-md p-3">
          {availableDeliveryAreas.map((area) => (
            <label key={area} className="flex items-center">
              <input
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={formData.food_provider?.delivery_areas?.includes(area) || false}
                onChange={() => handleDeliveryAreaChange(area)}
              />
              <span className="ml-2 text-sm text-gray-700">{area}</span>
            </label>
          ))}
        </div>
        {errors['food_provider.delivery_areas'] && (
          <p className="mt-1 text-sm text-red-600">{errors['food_provider.delivery_areas']}</p>
        )}
        <p className="mt-2 text-sm text-gray-500">
          Select all cities and areas where you can deliver food
        </p>
      </div>
    </div>
  );
};

export default FoodProviderForm;