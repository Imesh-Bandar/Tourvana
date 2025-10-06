import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCartIcon, TicketIcon, CalendarIcon } from '@heroicons/react/24/outline';

/**
 * Reusable Booking Button Component
 * 
 * Props:
 * - serviceType: 'food_menu' | 'food_package' | 'event_ticket' | 'tour_guide'
 * - serviceData: The service/item data (menu item, package, event, etc.)
 * - providerId: The provider's user ID
 * - disabled: Whether the button is disabled
 * - className: Additional CSS classes
 */
const BookingButton = ({ 
  serviceType, 
  serviceData, 
  providerId, 
  disabled = false,
  className = '',
  size = 'md' // 'sm' | 'md' | 'lg'
}) => {
  const navigate = useNavigate();

  const getButtonConfig = () => {
    switch (serviceType) {
      case 'food_menu':
        return {
          text: 'Order Now',
          icon: ShoppingCartIcon,
          route: '/book-food-menu',
          color: 'orange'
        };
      case 'food_package':
        return {
          text: 'Book Package',
          icon: ShoppingCartIcon,
          route: '/book-food-package',
          color: 'orange'
        };
      case 'event_ticket':
        return {
          text: 'Book Tickets',
          icon: TicketIcon,
          route: '/book-event-tickets',
          color: 'pink'
        };
      case 'tour_guide':
        return {
          text: 'Book Tour',
          icon: CalendarIcon,
          route: '/book-tour',
          color: 'blue'
        };
      default:
        return {
          text: 'Book Now',
          icon: CalendarIcon,
          route: '/book',
          color: 'orange'
        };
    }
  };

  const handleClick = () => {
    const config = getButtonConfig();
    
    navigate(config.route, {
      state: {
        serviceType,
        serviceData,
        providerId
      }
    });
  };

  const config = getButtonConfig();
  const Icon = config.icon;

  // Size classes
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-2.5 text-base',
    lg: 'px-8 py-3 text-lg'
  };

  // Color classes
  const colorClasses = {
    orange: 'bg-orange-500 hover:bg-orange-600 focus:ring-orange-500',
    pink: 'bg-pink-500 hover:bg-pink-600 focus:ring-pink-500',
    blue: 'bg-blue-500 hover:bg-blue-600 focus:ring-blue-500'
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`
        ${sizeClasses[size]}
        ${colorClasses[config.color]}
        text-white font-medium rounded-lg
        transition-all duration-200
        flex items-center justify-center gap-2
        shadow-md hover:shadow-lg
        disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none
        transform hover:scale-105 active:scale-95
        ${className}
      `}
    >
      <Icon className={`${size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5'}`} />
      {config.text}
    </button>
  );
};

export default BookingButton;
