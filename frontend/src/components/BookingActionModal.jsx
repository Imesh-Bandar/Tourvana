import React, { useState } from 'react';

const BookingActionModal = ({ 
  booking, 
  action, 
  isProvider, 
  onConfirm, 
  onCancel, 
  loading 
}) => {
  const [formData, setFormData] = useState({
    response_message: '',
    estimated_time: '',
    cancellation_reason: '',
    confirmation_code: '',
    status: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Prepare data based on action
    let actionData = {};
    
    switch (action) {
      case 'accept':
        actionData = {
          response_message: formData.response_message,
          estimated_time: formData.estimated_time
        };
        break;
      case 'reject':
        actionData = {
          response_message: formData.response_message || 'Booking not available'
        };
        break;
      case 'confirm':
        actionData = {
          response_message: formData.response_message
        };
        break;
      case 'cancel':
        actionData = {
          cancellation_reason: formData.cancellation_reason || 'Cancelled by user'
        };
        break;
      case 'checkin':
        actionData = {
          confirmation_code: formData.confirmation_code
        };
        break;
      case 'updateStatus':
        actionData = {
          status: formData.status
        };
        break;
    }

    onConfirm(actionData);
  };

  const getModalTitle = () => {
    const titles = {
      accept: 'Accept Booking',
      reject: 'Reject Booking',
      confirm: 'Confirm Booking',
      cancel: 'Cancel Booking',
      checkin: 'Check In Attendee',
      updateStatus: 'Update Booking Status'
    };
    return titles[action] || 'Booking Action';
  };

  const getModalDescription = () => {
    const descriptions = {
      accept: 'Accept this booking request and provide any additional details.',
      reject: 'Reject this booking request and provide a reason.',
      confirm: 'Confirm this booking to finalize the arrangement.',
      cancel: 'Cancel this booking. This action cannot be undone.',
      checkin: 'Check in the attendee using their confirmation code.',
      updateStatus: 'Update the operational status of this booking.'
    };
    return descriptions[action] || 'Perform action on this booking.';
  };

  const getActionButtonColor = () => {
    const colors = {
      accept: 'bg-green-600 hover:bg-green-700',
      reject: 'bg-red-600 hover:bg-red-700',
      confirm: 'bg-blue-600 hover:bg-blue-700',
      cancel: 'bg-red-600 hover:bg-red-700',
      checkin: 'bg-purple-600 hover:bg-purple-700',
      updateStatus: 'bg-orange-600 hover:bg-orange-700'
    };
    return colors[action] || 'bg-gray-600 hover:bg-gray-700';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {getModalTitle()}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {getModalDescription()}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4">
          {/* Booking Info */}
          <div className="mb-4 p-3 bg-gray-50 rounded-md">
            <p className="text-sm font-medium text-gray-900">
              Booking #{booking.booking_number}
            </p>
            <p className="text-sm text-gray-600">
              {booking.booking_type.replace('_', ' ').toUpperCase()} • 
              Status: {booking.status.toUpperCase()}
            </p>
            {booking.total_amount && (
              <p className="text-sm text-gray-600">
                Amount: ${booking.total_amount}
              </p>
            )}
          </div>

          {/* Action-specific fields */}
          {(action === 'accept' || action === 'reject' || action === 'confirm') && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {action === 'reject' ? 'Rejection Reason' : 'Response Message'}
                {action === 'reject' && <span className="text-red-500">*</span>}
              </label>
              <textarea
                name="response_message"
                value={formData.response_message}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={
                  action === 'accept' 
                    ? 'Thank you for choosing us! We will prepare your booking...'
                    : action === 'reject'
                    ? 'Sorry, we cannot accommodate this booking because...'
                    : 'Your booking has been confirmed...'
                }
                required={action === 'reject'}
              />
            </div>
          )}

          {action === 'accept' && (booking.booking_type === 'food_menu' || booking.booking_type === 'food_package') && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estimated Preparation Time
              </label>
              <input
                type="text"
                name="estimated_time"
                value={formData.estimated_time}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 30 minutes, 1 hour"
              />
            </div>
          )}

          {action === 'cancel' && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cancellation Reason
              </label>
              <textarea
                name="cancellation_reason"
                value={formData.cancellation_reason}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Please provide a reason for cancellation..."
              />
              
              <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="text-sm text-yellow-800">
                  <span className="font-medium">⚠️ Warning:</span> Cancelling this booking may incur charges based on the cancellation policy.
                </p>
              </div>
            </div>
          )}

          {action === 'checkin' && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirmation Code
              </label>
              <input
                type="text"
                name="confirmation_code"
                value={formData.confirmation_code}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                placeholder="Enter confirmation code"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                The attendee should provide their confirmation code for check-in.
              </p>
            </div>
          )}

          {action === 'updateStatus' && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Status <span className="text-red-500">*</span>
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select status</option>
                <option value="preparing">Preparing</option>
                <option value="ready">Ready for pickup/delivery</option>
                <option value="delivered">Delivered</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 px-4 py-2 text-sm font-medium text-white rounded-md ${getActionButtonColor()} disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Processing...
                </div>
              ) : (
                getModalTitle()
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingActionModal;