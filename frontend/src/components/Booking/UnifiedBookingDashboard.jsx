import React, { useState } from 'react';
import { useBookings } from '../../hooks/useBookings';
import api from '../../services/api';
import { handleApiError, showErrorNotification } from '../../utils/apiErrorHandler';
import {
  CalendarDaysIcon,
  ClockIcon,
  MapPinIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  BuildingOfficeIcon,
  ShoppingBagIcon,
  TicketIcon,
  EyeIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';

const UnifiedBookingDashboard = () => {
  const [activeTab, setActiveTab] = useState('all');
  const { 
    bookings, 
    loading, 
    error, 
    refreshBookings, 
    updateBookingStatus,
    removeBooking,
    isCacheValid
  } = useBookings('tourist', true); // Enable auto-refresh

  const getAllBookings = () => {
    const allBookings = [];
    
    // Add general bookings
    bookings.general.forEach(booking => {
      allBookings.push({
        ...booking,
        type: 'general',
        icon: UserGroupIcon,
        color: 'blue'
      });
    });
    
    // Add food orders
    bookings.food.forEach(order => {
      allBookings.push({
        ...order,
        type: 'food',
        icon: ShoppingBagIcon,
        color: 'green',
        service_date: order.delivery_date,
        service_time: order.delivery_time,
        provider_id: order.food_provider_id
      });
    });
    
    // Add event bookings
    bookings.events.forEach(booking => {
      allBookings.push({
        ...booking,
        type: 'event',
        icon: TicketIcon,
        color: 'purple',
        service_date: booking.event_id?.event_date,
        service_time: booking.event_id?.start_time,
        provider_id: booking.event_manager_id
      });
    });
    
    // Add hotel bookings
    bookings.hotels.forEach(booking => {
      allBookings.push({
        ...booking,
        type: 'hotel',
        icon: BuildingOfficeIcon,
        color: 'orange',
        service_date: booking.check_in_date,
        service_time: 'Check-in',
        provider_id: booking.hotel_manager_id
      });
    });
    
    // Sort by creation date (newest first)
    return allBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  const getFilteredBookings = () => {
    const allBookings = getAllBookings();
    
    if (activeTab === 'all') return allBookings;
    return allBookings.filter(booking => booking.type === activeTab);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'confirmed': return 'text-green-600 bg-green-100';
      case 'preparing': return 'text-blue-600 bg-blue-100';
      case 'ready': return 'text-purple-600 bg-purple-100';
      case 'delivered': return 'text-green-600 bg-green-100';
      case 'checked_in': return 'text-blue-600 bg-blue-100';
      case 'checked_out': return 'text-green-600 bg-green-100';
      case 'completed': return 'text-green-600 bg-green-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getBookingTitle = (booking) => {
    switch (booking.type) {
      case 'food':
        return `Food Order - ${booking.food_provider_id?.name || 'Food Provider'}`;
      case 'event':
        return booking.event_id?.title || 'Event Booking';
      case 'hotel':
        return `Hotel Stay - ${booking.hotel_manager_id?.name || 'Hotel'}`;
      default:
        return `${booking.provider_type} Service`;
    }
  };

  const getBookingSubtitle = (booking) => {
    switch (booking.type) {
      case 'food':
        return `${booking.items?.length || 0} items • $${booking.total_amount?.toFixed(2)}`;
      case 'event':
        return `${booking.number_of_tickets} ticket${booking.number_of_tickets > 1 ? 's' : ''} • $${booking.total_amount?.toFixed(2)}`;
      case 'hotel':
        return `${booking.number_of_nights} night${booking.number_of_nights > 1 ? 's' : ''} • $${booking.total_amount?.toFixed(2)}`;
      default:
        return `${booking.duration_text || ''} • $${booking.total_cost?.toFixed(2)}`;
    }
  };

  const handleCancelBooking = async (booking) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      let response;
      switch (booking.type) {
        case 'food':
          response = await api.foodBooking.cancelFoodOrder(booking._id);
          break;
        case 'event':
          response = await api.eventBooking.cancelEventBooking(booking._id);
          break;
        case 'hotel':
          response = await api.hotelBooking.cancelHotelBooking(booking._id);
          break;
        default:
          response = await api.booking.cancelBooking(booking._id);
          break;
      }
      
      if (response.success) {
        // Optimistically update the UI
        updateBookingStatus(booking._id, 'cancelled', booking.type);
        alert('Booking cancelled successfully');
      } else {
        throw new Error(response.message || 'Failed to cancel booking');
      }
    } catch (err) {
      console.error('Error cancelling booking:', err);
      const errorMessage = handleApiError(err, 'booking');
      alert(errorMessage);
      // Refresh to get the actual state
      refreshBookings();
    }
  };

  const canCancelBooking = (booking) => {
    return booking.can_cancel || 
           (booking.canBeCancelled && booking.canBeCancelled()) ||
           ['pending', 'confirmed'].includes(booking.status);
  };

  const tabs = [
    { id: 'all', name: 'All Bookings', count: getAllBookings().length },
    { id: 'general', name: 'Tour Guide', count: bookings.general.length },
    { id: 'food', name: 'Food Orders', count: bookings.food.length },
    { id: 'event', name: 'Events', count: bookings.events.length },
    { id: 'hotel', name: 'Hotels', count: bookings.hotels.length }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        <span className="ml-3 text-gray-600">Loading bookings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">My Bookings</h2>
        <div className="flex items-center space-x-3">
          {!isCacheValid && (
            <span className="text-sm text-gray-500">Data may be outdated</span>
          )}
          <button
            onClick={refreshBookings}
            disabled={loading}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <ExclamationCircleIcon className="w-5 h-5 text-red-400 mt-0.5" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.name}
              {tab.count > 0 && (
                <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                  activeTab === tab.id ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-600'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {getFilteredBookings().length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CalendarDaysIcon className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
            <p className="text-gray-600">
              {activeTab === 'all' 
                ? "You haven't made any bookings yet." 
                : `No ${activeTab} bookings found.`
              }
            </p>
          </div>
        ) : (
          getFilteredBookings().map((booking) => {
            const IconComponent = booking.icon;
            return (
              <div key={`${booking.type}-${booking._id}`} className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-full bg-${booking.color}-100`}>
                      <IconComponent className={`w-6 h-6 text-${booking.color}-600`} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {getBookingTitle(booking)}
                        </h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3">
                        {getBookingSubtitle(booking)}
                      </p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                        {booking.service_date && (
                          <div className="flex items-center">
                            <CalendarDaysIcon className="w-4 h-4 mr-2" />
                            <span>{new Date(booking.service_date).toLocaleDateString()}</span>
                          </div>
                        )}
                        
                        {booking.service_time && (
                          <div className="flex items-center">
                            <ClockIcon className="w-4 h-4 mr-2" />
                            <span>
                              {booking.service_time === 'Check-in' 
                                ? booking.service_time 
                                : typeof booking.service_time === 'string' 
                                  ? booking.service_time
                                  : new Date(booking.service_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
                              }
                            </span>
                          </div>
                        )}
                        
                        {booking.location && (
                          <div className="flex items-center">
                            <MapPinIcon className="w-4 h-4 mr-2" />
                            <span className="truncate">{booking.location}</span>
                          </div>
                        )}
                      </div>
                      
                      {booking.booking_id && (
                        <div className="mt-2">
                          <span className="text-xs text-gray-500">
                            ID: {booking.booking_id}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => {/* TODO: View details */}}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                      title="View Details"
                    >
                      <EyeIcon className="w-5 h-5" />
                    </button>
                    
                    {canCancelBooking(booking) && (
                      <button
                        onClick={() => handleCancelBooking(booking)}
                        className="p-2 text-red-400 hover:text-red-600 transition-colors"
                        title="Cancel Booking"
                      >
                        <XMarkIcon className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
                
                {booking.special_requests && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Special Requests:</span> {booking.special_requests}
                    </p>
                  </div>
                )}
                
                {booking.provider_response && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <span className="font-medium">Provider Response:</span> {booking.provider_response}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default UnifiedBookingDashboard;