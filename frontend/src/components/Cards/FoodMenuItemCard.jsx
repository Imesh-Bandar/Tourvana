import React from 'react';
import { useNavigate } from 'react-router-dom';
import BookingButton from '../Booking/BookingButton';

/**
 * Food Menu Item Card Component
 * Displays a menu item with booking functionality
 * 
 * Props:
 * - item: Menu item data
 * - providerId: Provider user ID
 * - showBookingButton: Whether to show booking button (default: true)
 */
const FoodMenuItemCard = ({ item, providerId, showBookingButton = true }) => {
  const navigate = useNavigate();

  const formatPrice = (price) => {
    if (typeof price === 'object' && price?.$numberDecimal) {
      return parseFloat(price.$numberDecimal).toFixed(2);
    }
    return typeof price === 'number' ? price.toFixed(2) : parseFloat(price || 0).toFixed(2);
  };

  const handleViewDetails = () => {
    navigate(`/food-menu/${item._id}`, {
      state: { item, providerId }
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={item.image_url || 'https://via.placeholder.com/400x300?text=Food+Item'}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x300?text=Food+Item';
          }}
        />
        {!item.is_available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="px-4 py-2 bg-red-500 text-white font-semibold rounded-lg">
              Currently Unavailable
            </span>
          </div>
        )}
        {item.is_available && (
          <div className="absolute top-4 right-4">
            <span className="px-3 py-1 bg-green-500 text-white text-sm font-semibold rounded-full shadow-lg">
              Available
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Category Badge */}
        {item.category && (
          <span className="inline-block px-3 py-1 bg-orange-100 text-orange-700 text-xs font-medium rounded-full mb-3">
            {item.category}
          </span>
        )}

        {/* Title */}
        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
          {item.name}
        </h3>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2 h-10">
          {item.description}
        </p>

        {/* Dietary Info */}
        {item.dietary_info && item.dietary_info.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {item.dietary_info.slice(0, 3).map((info, index) => (
              <span
                key={index}
                className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded"
              >
                {info}
              </span>
            ))}
            {item.dietary_info.length > 3 && (
              <span className="text-xs text-gray-500">
                +{item.dietary_info.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Price and Action */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <div>
            <p className="text-sm text-gray-500">Price</p>
            <p className="text-2xl font-bold text-orange-600">
              ${formatPrice(item.price)}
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
                serviceType="food_menu"
                serviceData={item}
                providerId={providerId}
                disabled={!item.is_available}
                size="md"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodMenuItemCard;
