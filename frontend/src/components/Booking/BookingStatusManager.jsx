import React, { useState } from 'react';
import { providerBookingAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import { getStatusConfig, canCancelBooking, canModifyBooking } from '../../utils/bookingHelpers';
import {
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ChatBubbleLeftRightIcon,
  CurrencyDollarIcon,
  CalendarDaysIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

/**
 * Booking Status Manager Component
 * 
 * Features:
 * - Comprehensive status management workflow
 * - Provider response handling
 * - Status transition validation
 * - Bulk status operations
 * - Status history tracking
 * - Automated status updates
 */
const BookingStatusManager = ({ 
  booking, 
  userRole, 
  onStatusUpdate,
  showHistory = true,
  allowBulkOperations = false,
  selectedBookings = []
}) => {
  const [loading, setLoading] = useState(false);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [responseData, setResponseData] = useState({
    action: '',
    provider_response: '',
    final_price: '',
    estimated_completion_date: ''
  });

  // Status transition rules
  const statusTransitions = {
    pending: {
      provider: ['approved', 'rejected'],
      tourist: ['cancelled']
    },
    approved: {
      provider: ['in_progress', 'cancelled', 'completed'],
      tourist: ['cancelled']
    },
    confirmed: {
      provider: ['in_progress', 'cancelled', 'completed'],
      tourist: ['cancelled']
    },
    in_progress: {
      provider: ['completed', 'cancelled'],
      tourist: []
    },
    completed: {
      provider: [],
      tourist: []
    },
    rejected: {
      provider: [],
      tourist: []
    },
    cancelled: {
      provider: [],
      tourist: []
    }
  };

  // Get available status transitions
  const getAvailableTransitions = (currentStatus, role) => {
    const transitions = statusTransitions[currentStatus];
    if (!transitions) return [];
    
    return transitions[role] || [];
  };

  // Handle status change
  const handleStatusChange = async (newStatus, bookingId = null) => {
    const targetBooking = bookingId ? { _id: bookingId } : booking;
    
    if (!targetBooking) return;

    // Validate transition
    const availableTransitions = getAvailableTransitions(targetBooking.status, userRole);
    if (!availableTransitions.includes(newStatus)) {
      toast.error('Invalid status transition');
      return;
    }

    // Show response modal for certain transitions
    if (['approved', 'rejected', 'cancelled'].includes(newStatus) && userRole !== 'tourist') {
      setResponseData({
        action: newStatus,
        provider_response: getDefaultResponseMessage(newStatus),
        final_price: newStatus === 'approved' ? (targetBooking.estimated_price || '') : '',
        estimated_completion_date: ''
      });
      setShowResponseModal(true);
      return;
    }

    // Direct status update for simple transitions
    await updateBookingStatus(targetBooking._id, newStatus);
  };

  // Get default response message
  const getDefaultResponseMessage = (status) => {
    const messages = {
      approved: 'Your booking has been approved! We look forward to serving you.',
      rejected: 'We apologize, but we cannot accommodate your booking request at this time.',
      cancelled: 'This booking has been cancelled.',
      completed: 'Service has been completed successfully. Thank you for choosing us!'
    };
    
    return messages[status] || '';
  };

  // Update booking status
  const updateBookingStatus = async (bookingId, newStatus, additionalData = {}) => {
    try {
      setLoading(true);
      
      let response;
      const data = {
        status: newStatus,
        ...additionalData
      };

      // Use appropriate API method based on status
      switch (newStatus) {
        case 'approved':
          response = await providerBookingAPI.approveBooking(bookingId, data);
          break;
        case 'rejected':
          response = await providerBookingAPI.rejectBooking(bookingId, data);
          break;
        case 'cancelled':
          response = await providerBookingAPI.cancelBooking(bookingId);
          break;
        default:
          // Generic status update - would need to implement this API endpoint
          response = await providerBookingAPI.updateStatus(bookingId, data);
          break;
      }

      if (response?.success) {
        toast.success(`Booking ${newStatus} successfully!`);
        
        if (onStatusUpdate) {
          onStatusUpdate(response.data);
        }
      } else {
        throw new Error(response?.message || `Failed to ${newStatus} booking`);
      }
    } catch (error) {
      console.error(`Error updating booking status to ${newStatus}:`, error);
      toast.error(error.message || `Failed to update booking status`);
    } finally {
      setLoading(false);
    }
  };

  // Handle bulk status update
  const handleBulkStatusUpdate = async (newStatus) => {
    if (!selectedBookings.length) {
      toast.error('No bookings selected');
      return;
    }

    const confirmMessage = `Are you sure you want to ${newStatus} ${selectedBookings.length} booking(s)?`;
    if (!window.confirm(confirmMessage)) return;

    try {
      setLoading(true);
      
      const promises = selectedBookings.map(bookingId => 
        updateBookingStatus(bookingId, newStatus, {
          provider_response: `Bulk ${newStatus} operation`
        })
      );

      await Promise.all(promises);
      toast.success(`Successfully ${newStatus} ${selectedBookings.length} booking(s)`);
      
    } catch (error) {
      console.error('Error in bulk status update:', error);
      toast.error('Some bookings could not be updated');
    } finally {
      setLoading(false);
    }
  };

  // Submit response with status update
  const submitStatusWithResponse = async () => {
    if (!booking) return;

    try {
      setLoading(true);
      
      const data = {
        provider_response: responseData.provider_response
      };

      if (responseData.final_price) {
        data.final_price = parseFloat(responseData.final_price);
      }

      if (responseData.estimated_completion_date) {
        data.estimated_completion_date = responseData.estimated_completion_date;
      }

      await updateBookingStatus(booking._id, responseData.action, data);
      
      setShowResponseModal(false);
      setResponseData({
        action: '',
        provider_response: '',
        final_price: '',
        estimated_completion_date: ''
      });
      
    } catch (error) {
      console.error('Error submitting status with response:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get status badge component
  const StatusBadge = ({ status, size = 'normal' }) => {
    const config = getStatusConfig(status);
    const sizeClasses = size === 'small' ? 'px-2 py-1 text-xs' : 'px-3 py-1 text-sm';
    
    return (
      <span className={`inline-flex items-center ${sizeClasses} rounded-full font-medium border ${config.styles}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  // Render status action buttons
  const renderStatusActions = () => {
    if (!booking) return null;

    const availableTransitions = getAvailableTransitions(booking.status, userRole);
    
    if (availableTransitions.length === 0) {
      return (
        <div className="text-sm text-gray-500">
          No actions available for current status
        </div>
      );
    }

    return (
      <div className="flex flex-wrap gap-2">
        {availableTransitions.map(status => {
          const config = getStatusConfig(status);
          const isDestructive = ['rejected', 'cancelled'].includes(status);
          
          return (
            <button
              key={status}
              onClick={() => handleStatusChange(status)}
              disabled={loading}
              className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                isDestructive
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : status === 'approved'
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              {status === 'approved' && <CheckCircleIcon className="w-4 h-4 mr-2" />}
              {status === 'rejected' && <XCircleIcon className="w-4 h-4 mr-2" />}
              {status === 'cancelled' && <XCircleIcon className="w-4 h-4 mr-2" />}
              {status === 'in_progress' && <ClockIcon className="w-4 h-4 mr-2" />}
              {status === 'completed' && <CheckCircleIcon className="w-4 h-4 mr-2" />}
              
              {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
            </button>
          );
        })}
      </div>
    );
  };

  // Render bulk actions
  const renderBulkActions = () => {
    if (!allowBulkOperations || !selectedBookings.length) return null;

    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <CheckCircleIcon className="w-5 h-5 text-blue-600 mr-2" />
            <span className="text-sm font-medium text-blue-900">
              {selectedBookings.length} booking(s) selected
            </span>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => handleBulkStatusUpdate('approved')}
              disabled={loading}
              className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition-colors disabled:opacity-50"
            >
              Approve All
            </button>
            <button
              onClick={() => handleBulkStatusUpdate('rejected')}
              disabled={loading}
              className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors disabled:opacity-50"
            >
              Reject All
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Render status history
  const renderStatusHistory = () => {
    if (!showHistory || !booking) return null;

    // Mock status history - replace with actual data
    const statusHistory = [
      {
        status: 'pending',
        timestamp: booking.createdAt,
        user: 'System',
        note: 'Booking created'
      },
      ...(booking.response_date ? [{
        status: booking.status,
        timestamp: booking.response_date,
        user: booking.provider_id?.name || 'Provider',
        note: booking.provider_response
      }] : [])
    ];

    return (
      <div className="mt-6">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Status History</h4>
        <div className="space-y-3">
          {statusHistory.map((entry, index) => (
            <div key={index} className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <StatusBadge status={entry.status} size="small" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">{entry.user}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(entry.timestamp).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                {entry.note && (
                  <p className="text-sm text-gray-600 mt-1">{entry.note}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Bulk Actions */}
      {renderBulkActions()}

      {/* Current Status */}
      {booking && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <h3 className="text-lg font-medium text-gray-900">Booking Status</h3>
              <StatusBadge status={booking.status} />
            </div>
            
            {loading && (
              <div className="flex items-center text-sm text-gray-500">
                <ArrowPathIcon className="w-4 h-4 mr-2 animate-spin" />
                Updating...
              </div>
            )}
          </div>

          {/* Status Actions */}
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Available Actions</h4>
            {renderStatusActions()}
          </div>

          {/* Status History */}
          {renderStatusHistory()}
        </div>
      )}

      {/* Response Modal */}
      {showResponseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {responseData.action === 'approved' ? 'Approve Booking' : 
               responseData.action === 'rejected' ? 'Reject Booking' : 
               'Update Booking Status'}
            </h3>
            
            <div className="space-y-4">
              {/* Final Price (for approvals) */}
              {responseData.action === 'approved' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <CurrencyDollarIcon className="w-4 h-4 inline mr-1" />
                    Final Price (optional)
                  </label>
                  <input
                    type="number"
                    value={responseData.final_price}
                    onChange={(e) => setResponseData(prev => ({ ...prev, final_price: e.target.value }))}
                    placeholder="Enter final price"
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              )}

              {/* Estimated Completion Date */}
              {['approved', 'in_progress'].includes(responseData.action) && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <CalendarDaysIcon className="w-4 h-4 inline mr-1" />
                    Estimated Completion Date (optional)
                  </label>
                  <input
                    type="date"
                    value={responseData.estimated_completion_date}
                    onChange={(e) => setResponseData(prev => ({ ...prev, estimated_completion_date: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              )}
              
              {/* Response Message */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <ChatBubbleLeftRightIcon className="w-4 h-4 inline mr-1" />
                  Response Message {responseData.action === 'rejected' && <span className="text-red-500">*</span>}
                </label>
                <textarea
                  value={responseData.provider_response}
                  onChange={(e) => setResponseData(prev => ({ ...prev, provider_response: e.target.value }))}
                  rows="4"
                  placeholder={
                    responseData.action === 'approved' 
                      ? "Add a message for the customer (optional)..."
                      : responseData.action === 'rejected'
                      ? "Please provide a reason for rejection..."
                      : "Add a message for the customer..."
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required={responseData.action === 'rejected'}
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={() => {
                  setShowResponseModal(false);
                  setResponseData({
                    action: '',
                    provider_response: '',
                    final_price: '',
                    estimated_completion_date: ''
                  });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={submitStatusWithResponse}
                disabled={loading || (responseData.action === 'rejected' && !responseData.provider_response.trim())}
                className={`flex-1 px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  responseData.action === 'approved'
                    ? 'bg-green-500 hover:bg-green-600'
                    : responseData.action === 'rejected'
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-blue-500 hover:bg-blue-600'
                }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </div>
                ) : (
                  `Confirm ${responseData.action.charAt(0).toUpperCase() + responseData.action.slice(1)}`
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingStatusManager;