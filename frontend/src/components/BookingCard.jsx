import React, { useState } from 'react';
import BookingActionModal from './BookingActionModal';

const BookingCard = ({ 
  booking, 
  isProvider, 
  onAction, 
  getBookingTypeIcon, 
  getStatusColor 
}) => {
  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const handleActionClick = (action) => {
    setSelectedAction(action);
    setShowActionModal(true);
  };

  const handleActionConfirm = async (actionData) => {
    try {
      setActionLoading(true);
      await onAction(booking._id, booking.booking_type, selectedAction, actionData);
      setShowActionModal(false);
      setSelectedAction(null);
    } catch (error) {
      console.error('Action failed:', error);
      // You might want to show an error toast here
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  const getBookingTitle = () => {
    switch (booking.booking_type) {
      case 'tour_guide':
        return booking.destination || 'Tour Booking';
      case 'food_menu':
        return `Food Order (${booking.items?.length || 0} items)`;
      case 'food_package':
        return booking.package_name || 'Food Package';
      case 'event_ticket':
        return booking.event_title || 'Event Ticket';
      case 'food_provider':
        return `Food Service - ${booking.service_details?.meal_type || 'Custom'}`;
      case 'event_manager':
        return `Event Service - ${booking.service_details?.event_type || 'Custom'}`;
      case 'hotel_manager':
        return `Hotel Service - ${booking.service_details?.room_type || 'Custom'}`;
      case 'provider':
      case 'provider_booking':
        return `${booking.provider_type?.replace('_', ' ') || 'Provider'} Service`;
      default:
        return 'Booking';
    }
  };

  const getBookingSubtitle = () => {
    if (isProvider) {
      return `Customer: ${booking.tourist_name || 'Unknown'}`;
    } else {
      return `Provider: ${booking.provider_name || booking.event_manager_id?.name || 'Unknown'}`;
    }
  };

  const getAvailableActions = () => {
    const actions = [];
    
    if (isProvider) {
      // Provider actions
      switch (booking.status) {
        case 'pending':
          actions.push('accept', 'reject');
          break;
        case 'accepted':
        case 'approved': // For ProviderBooking
          actions.push('confirm');
          if (booking.booking_type === 'food_menu' || booking.booking_type === 'food_package') {
            actions.push('updateStatus');
          }
          break;
        case 'confirmed':
          if (booking.booking_type === 'event_ticket') {
            actions.push('checkin');
          }
          if (booking.booking_type === 'food_menu' || booking.booking_type === 'food_package') {
            actions.push('updateStatus');
          }
          break;
      }
      
      // Cancel is available for most statuses
      if (['pending', 'accepted', 'confirmed', 'approved'].includes(booking.status)) {
        actions.push('cancel');
      }
    } else {
      // Tourist actions
      if (['pending', 'accepted', 'confirmed', 'approved'].includes(booking.status)) {
        actions.push('cancel');
      }
    }

    return actions;
  };

  const getActionButtonStyle = (action) => {
    const styles = {
      accept: 'bg-green-600 hover:bg-green-700 text-white',
      reject: 'bg-red-600 hover:bg-red-700 text-white',
      confirm: 'bg-blue-600 hover:bg-blue-700 text-white',
      cancel: 'bg-gray-600 hover:bg-gray-700 text-white',
      checkin: 'bg-purple-600 hover:bg-purple-700 text-white',
      updateStatus: 'bg-orange-600 hover:bg-orange-700 text-white'
    };
    return styles[action] || 'bg-gray-600 hover:bg-gray-700 text-white';
  };

  const getActionLabel = (action) => {
    const labels = {
      accept: 'Accept',
      reject: 'Reject',
      confirm: 'Confirm',
      cancel: 'Cancel',
      checkin: 'Check In',
      updateStatus: 'Update Status'
    };
    return labels[action] || action;
  };

  const availableActions = getAvailableActions();

  return (
    <>
      <div className="px-6 py-4 hover:bg-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-2xl">
              {getBookingTypeIcon(booking.booking_type)}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  {getBookingTitle()}
                </h3>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(booking.status)}`}>
                  {booking.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {getBookingSubtitle()}
              </p>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                <span>#{booking.booking_number}</span>
                <span>•</span>
                <span>{formatDate(booking.createdAt)}</span>
                {booking.total_amount && (
                  <>
                    <span>•</span>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(booking.total_amount)}
                    </span>
                  </>
                )}
              </div>
              
              {/* Additional booking-specific info */}
              {booking.booking_type === 'event_ticket' && booking.event_date && (
                <div className="mt-2 text-sm text-gray-600">
                  Event Date: {formatDate(booking.event_date)}
                </div>
              )}
              
              {(booking.booking_type === 'food_menu' || booking.booking_type === 'food_package') && booking.booking_date && (
                <div className="mt-2 text-sm text-gray-600">
                  Delivery Date: {formatDate(booking.booking_date)}
                  {booking.delivery_time && ` at ${booking.delivery_time}`}
                </div>
              )}
              
              {booking.booking_type === 'tour_guide' && (
                <div className="mt-2 text-sm text-gray-600">
                  Tour: {formatDate(booking.start_date)} - {formatDate(booking.end_date)}
                  {booking.number_of_people && ` • ${booking.number_of_people} people`}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          {availableActions.length > 0 && (
            <div className="flex space-x-2">
              {availableActions.map((action) => (
                <button
                  key={action}
                  onClick={() => handleActionClick(action)}
                  disabled={actionLoading}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${getActionButtonStyle(action)} disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {getActionLabel(action)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Provider Response */}
        {(booking.provider_response || booking.guide_response || booking.manager_response) && (
          <div className="mt-3 p-3 bg-blue-50 rounded-md">
            <p className="text-sm text-blue-800">
              <span className="font-medium">Provider Response: </span>
              {booking.provider_response || booking.guide_response || booking.manager_response}
            </p>
          </div>
        )}

        {/* Special Requests */}
        {booking.special_requests && (
          <div className="mt-3 p-3 bg-yellow-50 rounded-md">
            <p className="text-sm text-yellow-800">
              <span className="font-medium">Special Requests: </span>
              {booking.special_requests}
            </p>
          </div>
        )}

        {/* Confirmation Code for Event Tickets */}
        {booking.booking_type === 'event_ticket' && booking.confirmation_code && booking.status === 'confirmed' && (
          <div className="mt-3 p-3 bg-green-50 rounded-md">
            <p className="text-sm text-green-800">
              <span className="font-medium">Confirmation Code: </span>
              <span className="font-mono text-lg">{booking.confirmation_code}</span>
            </p>
          </div>
        )}
      </div>

      {/* Action Modal */}
      {showActionModal && (
        <BookingActionModal
          booking={booking}
          action={selectedAction}
          isProvider={isProvider}
          onConfirm={handleActionConfirm}
          onCancel={() => {
            setShowActionModal(false);
            setSelectedAction(null);
          }}
          loading={actionLoading}
        />
      )}
    </>
  );
};

export default BookingCard;