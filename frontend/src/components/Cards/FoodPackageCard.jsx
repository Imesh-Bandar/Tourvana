import React from 'react';
import { useNavigate } from 'react-router-dom';
import BookingButton from '../Booking/BookingButton';
import { UsersIcon, ClockIcon } from '@heroicons/react/24/outline';

/**
 * Food Package Card Component
 * Displays a food package with booking functionality
 * 
 * Props:
 * - packageData: Package data
 * - providerId: Provider user ID
 * - showBookingButton: Whether to show booking button (default: true)
 */
const FoodPackageCard = ({ packageData, providerId, showBookingButton = true }) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/food-package/${packageData._id}`, {
      state: { package: packageData, providerId }
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
      {/* Image */}
      <div className="relative h-56 overflow-hidden">
        <img
          src={packageData.image_url || 'https://via.placeholder.com/400x350?text=Food+Package'}
          alt={packageData.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x350?text=Food+Package';
          }}
        />
        {!packageData.is_available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="px-4 py-2 bg-red-500 text-white font-semibold rounded-lg">
              Currently Unavailable
            </span>
          </div>
        )}
        {packageData.is_featured && (
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 bg-yellow-500 text-white text-sm font-semibold rounded-full shadow-lg flex items-center gap-1">
              ⭐ Featured
            </span>
          </div>
        )}
        {packageData.is_available && (
          <div className="absolute top-4 right-4">
            <span className="px-3 py-1 bg-green-500 text-white text-sm font-semibold rounded-full shadow-lg">
              Available
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Category */}
        {packageData.category && (
          <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full mb-3">
            {packageData.category}
          </span>
        )}

        {/* Title */}
        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
          {packageData.name}
        </h3>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2 h-10">
          {packageData.description}
        </p>

        {/* Package Details */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <UsersIcon className="w-4 h-4 mr-2 text-gray-400" />
            <span>Serves {packageData.serves} people</span>
          </div>
          {packageData.preparation_time && (
            <div className="flex items-center text-sm text-gray-600">
              <ClockIcon className="w-4 h-4 mr-2 text-gray-400" />
              <span>{packageData.preparation_time} mins preparation</span>
            </div>
          )}
        </div>

        {/* Items Included */}
        {packageData.items && packageData.items.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-500 mb-2 font-medium">Includes:</p>
            <div className="flex flex-wrap gap-1">
              {packageData.items.slice(0, 3).map((item, index) => (
                <span 
                  key={index} 
                  className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                >
                  {typeof item === 'string' ? item : item.name || item.item_id?.name}
                </span>
              ))}
              {packageData.items.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                  +{packageData.items.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Dietary Info */}
        {packageData.dietary_info && packageData.dietary_info.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {packageData.dietary_info.map((info, index) => (
              <span
                key={index}
                className="px-2 py-0.5 bg-green-50 text-green-700 text-xs rounded"
              >
                {info}
              </span>
            ))}
          </div>
        )}

        {/* Price and Action */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
          <div>
            <p className="text-sm text-gray-500">Starting from</p>
            <p className="text-2xl font-bold text-orange-600">
              ${typeof packageData.price === 'number' ? packageData.price.toFixed(2) : parseFloat(packageData.price || 0).toFixed(2)}
            </p>
          </div>
          
          {showBookingButton && (
            <div className="flex gap-2">
              <button
                onClick={handleViewDetails}
                className="px-4 py-2 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-colors"
              >
                Details
              </button>
              <BookingButton
                serviceType="food_package"
                serviceData={packageData}
                providerId={providerId}
                disabled={!packageData.is_available}
                size="md"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodPackageCard;
