import React, { useState, useEffect } from 'react';
import { providerBookingAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  XMarkIcon,
  CalendarDaysIcon,
  ClockIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  ChatBubbleLeftRightIcon,
  PrinterIcon,
  ShareIcon,
  PencilIcon
} from '@heroicons/react/24/outline';

/**
 * Comprehensive Booking Details Modal Component
 * 
 * Features:
 * - Detailed booking information display
 * - Status management actions
 * - Communication history
 * - Print and share functionality
 * - Responsive design
 * - Real-time updates
 */
const BookingDetailsModal = ({ 
  booking, 
  isOpen, 
  onClose, 
  onStatusUpdate, 
  userRole = 'tourist',
  canEdit = false 
}) => {
  const [loading, setLoading] = useState(false);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [responseData, setResponseData] = useState({
    action: '',
    provider_response: '',
    final_price: ''
  });
  const [bookingDetails, setBookingDetails] = useState(booking);

  // Update booking details when prop changes
  useEffect(() => {
    setBookingDetails(booking);
  }, [booking]);

  // Fetch latest booking details
  const refreshBookingDetails = async () => {
    if (!booking?._id) return;
    
    try {
      setLoading(true);
      const response = await providerBookingAPI.getBookingDetails(booking._id);
      
      if (response.success) {
        setBookingDetails(response.data);
      }
    } catch (error) {
      console.error('Error refreshing booking details:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle status update actions
  const handleStatusAction = (action) => {
    setResponseData({
      action,
      provider_response: action === 'approve' 
        ? 'Your booking has been approved! We look forward to serving you.' 
        : '',
      final_price: action === 'approve' ? (bookingDetails?.estimated_price || '') : ''
    });
    setShowResponseModal(true);
  };

  // Submit status update
  const submitStatusUpdate = async () => {
    if (!bookingDetails?._id) return;
    
    try {
      setLoading(true);
      const data = {
        provider_response: responseData.provider_response
      };

      if (responseData.action === 'approve' && responseData.final_price) {
        data.final_price = parseFloat(responseData.final_price);
      }

      let response;
      if (responseData.action === 'approve') {
        response = await providerBookingAPI.approveBooking(bookingDetails._id, data);
      } else if (responseData.action === 'reject') {
        response = await providerBookingAPI.rejectBooking(bookingDetails._id, data);
      }
      
      if (response?.success) {
        toast.success(`Booking ${responseData.action}d successfully!`);
        setShowResponseModal(false);
        setResponseData({ action: '', provider_response: '', final_price: '' });
        
        // Refresh booking details
        await refreshBookingDetails();
        
        // Notify parent component
        if (onStatusUpdate) {
          onStatusUpdate(response.data);
        }
      } else {
        throw new Error(response?.message || `Failed to ${responseData.action} booking`);
      }
    } catch (error) {
      console.error(`Error ${responseData.action}ing booking:`, error);
      toast.error(error.message || `Failed to ${responseData.action} booking`);
    } finally {
      setLoading(false);
    }
  };

  // Handle booking cancellation
  const handleCancelBooking = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      setLoading(true);
      const response = await providerBookingAPI.cancelBooking(bookingDetails._id);
      
      if (response.success) {
        toast.success('Booking cancelled successfully');
        await refreshBookingDetails();
        
        if (onStatusUpdate) {
          onStatusUpdate(response.data);
        }
      } else {
        throw new Error(response.message || 'Failed to cancel booking');
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error(error.message || 'Failed to cancel booking');
    } finally {
      setLoading(false);
    }
  };

  // Print booking details
  const handlePrint = () => {
    const printContent = document.getElementById('booking-details-print');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <html>
          <head>
            <title>Booking Details - ${bookingDetails?.booking_reference}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .section { margin-bottom: 20px; }
              .section h3 { border-bottom: 1px solid #ccc; padding-bottom: 5px; }
              .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
              .status { padding: 5px 10px; border-radius: 5px; font-weight: bold; }
              .status.pending { background: #fef3c7; color: #92400e; }
              .status.approved { background: #d1fae5; color: #065f46; }
              .status.rejected { background: #fee2e2; color: #991b1b; }
              .status.cancelled { background: #f3f4f6; color: #374151; }
              .status.completed { background: #dbeafe; color: #1e40af; }
            </style>
          </head>
          <body>
            ${printContent.innerHTML}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  // Share booking details
  const handleShare = async () => {
    const shareData = {
      title: `Booking Details - ${bookingDetails?.booking_reference}`,
      text: `Booking with ${bookingDetails?.provider_id?.name || 'Provider'} on ${new Date(bookingDetails?.booking_date).toLocaleDateString()}`,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback: copy to clipboard
      const textToCopy = `${shareData.title}\n${shareData.text}\n${shareData.url}`;
      navigator.clipboard.writeText(textToCopy).then(() => {
        toast.success('Booking details copied to clipboard');
      });
    }
  };

  // Format date and time
  const formatDateTime = (dateString, includeTime = true) => {
    const date = new Date(dateString);
    const options = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      ...(includeTime && { hour: '2-digit', minute: '2-digit' })
    };
    return date.toLocaleDateString('en-US', options);
  };

  // Get status badge
  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      approved: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
      cancelled: 'bg-gray-100 text-gray-800 border-gray-200',
      completed: 'bg-blue-100 text-blue-800 border-blue-200'
    };

    const icons = {
      pending: ClockIcon,
      approved: CheckCircleIcon,
      rejected: XCircleIcon,
      cancelled: XCircleIcon,
      completed: CheckCircleIcon
    };

    const IconComponent = icons[status] || ClockIcon;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${styles[status] || styles.pending}`}>
        <IconComponent className="w-4 h-4 mr-2" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  // Get provider type specific fields
  const getProviderSpecificFields = () => {
    if (!bookingDetails?.service_details) return [];
    
    const details = bookingDetails.service_details;
    const fields = [];
    
    switch (bookingDetails.provider_type) {
      case 'tour_guide':
        if (details.tour_type) fields.push({ label: 'Tour Type', value: details.tour_type });
        if (details.tour_location) fields.push({ label: 'Tour Location', value: details.tour_location });
        if (details.languages_required) fields.push({ label: 'Languages', value: details.languages_required.join(', ') });
        break;
      
      case 'food_provider':
        if (details.meal_type) fields.push({ label: 'Meal Type', value: details.meal_type });
        if (details.cuisine_preference) fields.push({ label: 'Cuisine', value: details.cuisine_preference.join(', ') });
        if (details.dietary_restrictions) fields.push({ label: 'Dietary Restrictions', value: details.dietary_restrictions.join(', ') });
        if (details.delivery_address) fields.push({ label: 'Delivery Address', value: details.delivery_address });
        break;
      
      case 'event_manager':
        if (details.event_type) fields.push({ label: 'Event Type', value: details.event_type });
        if (details.event_venue) fields.push({ label: 'Venue', value: details.event_venue });
        if (details.event_theme) fields.push({ label: 'Theme', value: details.event_theme });
        if (details.expected_guests) fields.push({ label: 'Expected Guests', value: details.expected_guests });
        break;
      
      case 'hotel_manager':
        if (details.room_type) fields.push({ label: 'Room Type', value: details.room_type });
        if (details.check_in_date) fields.push({ label: 'Check-in', value: formatDateTime(details.check_in_date, false) });
        if (details.check_out_date) fields.push({ label: 'Check-out', value: formatDateTime(details.check_out_date, false) });
        if (details.number_of_rooms) fields.push({ label: 'Number of Rooms', value: details.number_of_rooms });
        if (details.room_preferences) fields.push({ label: 'Preferences', value: details.room_preferences.join(', ') });
        break;
    }
    
    return fields;
  };

  if (!isOpen || !bookingDetails) return null;

  return (
    <>
      {/* Main Modal */}
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-6xl w-full max-h-[95vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Booking Details</h2>
              <p className="text-gray-600 font-mono">{bookingDetails.booking_reference}</p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handlePrint}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Print"
              >
                <PrinterIcon className="w-5 h-5" />
              </button>
              <button
                onClick={handleShare}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Share"
              >
                <ShareIcon className="w-5 h-5" />
              </button>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6" id="booking-details-print">
            {loading && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Main Details */}
              <div className="lg:col-span-2 space-y-6">
                {/* Status and Basic Info */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Booking Status</h3>
                    {getStatusBadge(bookingDetails.status)}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Booking Date</label>
                      <div className="flex items-center mt-1">
                        <CalendarDaysIcon className="w-4 h-4 mr-2 text-gray-400" />
                        <span className="text-gray-900">{formatDateTime(bookingDetails.booking_date, false)}</span>
                      </div>
                    </div>
                    
                    {(bookingDetails.start_time || bookingDetails.end_time) && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Time</label>
                        <div className="flex items-center mt-1">
                          <ClockIcon className="w-4 h-4 mr-2 text-gray-400" />
                          <span className="text-gray-900">
                            {bookingDetails.start_time} - {bookingDetails.end_time}
                          </span>
                        </div>
                      </div>
                    )}
                    
                    <div>
                      <label className="text-sm font-medium text-gray-500">Number of People</label>
                      <div className="flex items-center mt-1">
                        <UserIcon className="w-4 h-4 mr-2 text-gray-400" />
                        <span className="text-gray-900">{bookingDetails.number_of_people}</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-500">Created</label>
                      <div className="flex items-center mt-1">
                        <CalendarDaysIcon className="w-4 h-4 mr-2 text-gray-400" />
                        <span className="text-gray-900">{formatDateTime(bookingDetails.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Customer/Provider Information */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    {userRole === 'tourist' ? 'Provider' : 'Customer'} Information
                  </h3>
                  
                  <div className="flex items-start space-x-4">
                    <img
                      src={
                        userRole === 'tourist' 
                          ? (bookingDetails.provider_id?.profile_picture || '/api/placeholder/60/60')
                          : (bookingDetails.tourist_id?.profile_picture || '/api/placeholder/60/60')
                      }
                      alt="Profile"
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <h4 className="text-lg font-medium text-gray-900">
                        {userRole === 'tourist' 
                          ? (bookingDetails.provider_id?.name || 'Provider')
                          : (bookingDetails.tourist_id?.name || bookingDetails.contact_name)
                        }
                      </h4>
                      {userRole === 'tourist' && (
                        <p className="text-gray-600 capitalize">
                          {bookingDetails.provider_type?.replace('_', ' ')}
                        </p>
                      )}
                      
                      <div className="mt-3 space-y-2">
                        <div className="flex items-center">
                          <EnvelopeIcon className="w-4 h-4 mr-2 text-gray-400" />
                          <span className="text-gray-900">
                            {userRole === 'tourist' 
                              ? bookingDetails.provider_id?.email
                              : bookingDetails.contact_email
                            }
                          </span>
                        </div>
                        <div className="flex items-center">
                          <PhoneIcon className="w-4 h-4 mr-2 text-gray-400" />
                          <span className="text-gray-900">{bookingDetails.contact_phone}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Location */}
                {bookingDetails.location && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Location</h3>
                    <div className="flex items-start">
                      <MapPinIcon className="w-5 h-5 mr-3 text-gray-400 mt-0.5" />
                      <p className="text-gray-900">{bookingDetails.location}</p>
                    </div>
                  </div>
                )}

                {/* Service Details */}
                {getProviderSpecificFields().length > 0 && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {getProviderSpecificFields().map((field, index) => (
                        <div key={index}>
                          <label className="text-sm font-medium text-gray-500">{field.label}</label>
                          <p className="text-gray-900 mt-1">{field.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Special Requests */}
                {bookingDetails.special_requests && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Special Requests</h3>
                    <div className="flex items-start">
                      <DocumentTextIcon className="w-5 h-5 mr-3 text-gray-400 mt-0.5" />
                      <p className="text-gray-900">{bookingDetails.special_requests}</p>
                    </div>
                  </div>
                )}

                {/* Provider Response */}
                {bookingDetails.provider_response && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      {userRole === 'tourist' ? 'Provider Response' : 'Your Response'}
                    </h3>
                    <div className={`p-4 rounded-lg ${
                      bookingDetails.status === 'approved' ? 'bg-green-50 border border-green-200' : 
                      bookingDetails.status === 'rejected' ? 'bg-red-50 border border-red-200' : 
                      'bg-gray-50 border border-gray-200'
                    }`}>
                      <div className="flex items-start">
                        <ChatBubbleLeftRightIcon className="w-5 h-5 mr-3 text-gray-400 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-gray-900">{bookingDetails.provider_response}</p>
                          {bookingDetails.response_date && (
                            <p className="text-xs text-gray-500 mt-2">
                              Responded on {formatDateTime(bookingDetails.response_date)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column - Pricing and Actions */}
              <div className="space-y-6">
                {/* Pricing */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Pricing</h3>
                  
                  <div className="space-y-3">
                    {bookingDetails.estimated_price > 0 && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Estimated Price:</span>
                        <span className="text-gray-900">${bookingDetails.estimated_price.toFixed(2)}</span>
                      </div>
                    )}
                    
                    {bookingDetails.final_price > 0 && (
                      <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                        <span className="text-lg font-semibold text-gray-900">Final Price:</span>
                        <span className="text-lg font-bold text-green-600">
                          ${bookingDetails.final_price.toFixed(2)}
                        </span>
                      </div>
                    )}
                    
                    {bookingDetails.estimated_price === 0 && bookingDetails.final_price === 0 && (
                      <div className="text-center py-4">
                        <CurrencyDollarIcon className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-gray-500">Price to be determined</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
                  
                  <div className="space-y-3">
                    {/* Provider Actions */}
                    {userRole !== 'tourist' && bookingDetails.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleStatusAction('approve')}
                          disabled={loading}
                          className="w-full flex items-center justify-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                        >
                          <CheckCircleIcon className="w-4 h-4 mr-2" />
                          Approve Booking
                        </button>
                        <button
                          onClick={() => handleStatusAction('reject')}
                          disabled={loading}
                          className="w-full flex items-center justify-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                        >
                          <XCircleIcon className="w-4 h-4 mr-2" />
                          Reject Booking
                        </button>
                      </>
                    )}

                    {/* Tourist Actions */}
                    {userRole === 'tourist' && ['pending', 'approved'].includes(bookingDetails.status) && (
                      <button
                        onClick={handleCancelBooking}
                        disabled={loading}
                        className="w-full flex items-center justify-center px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                      >
                        <XCircleIcon className="w-4 h-4 mr-2" />
                        Cancel Booking
                      </button>
                    )}

                    {/* Edit Action (if applicable) */}
                    {canEdit && bookingDetails.status === 'pending' && (
                      <button
                        onClick={() => {/* TODO: Implement edit functionality */}}
                        className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <PencilIcon className="w-4 h-4 mr-2" />
                        Edit Booking
                      </button>
                    )}
                  </div>
                </div>

                {/* Booking Timeline */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">Booking Created</p>
                        <p className="text-xs text-gray-500">{formatDateTime(bookingDetails.createdAt)}</p>
                      </div>
                    </div>
                    
                    {bookingDetails.response_date && (
                      <div className="flex items-start">
                        <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                          bookingDetails.status === 'approved' ? 'bg-green-500' : 'bg-red-500'
                        }`}></div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">
                            Booking {bookingDetails.status === 'approved' ? 'Approved' : 'Rejected'}
                          </p>
                          <p className="text-xs text-gray-500">{formatDateTime(bookingDetails.response_date)}</p>
                        </div>
                      </div>
                    )}
                    
                    {bookingDetails.status === 'completed' && (
                      <div className="flex items-start">
                        <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">Service Completed</p>
                          <p className="text-xs text-gray-500">{formatDateTime(bookingDetails.updatedAt)}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Response Modal */}
      {showResponseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {responseData.action === 'approve' ? 'Approve Booking' : 'Reject Booking'}
            </h3>
            
            <div className="space-y-4">
              {responseData.action === 'approve' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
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
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Response Message {responseData.action === 'reject' && <span className="text-red-500">*</span>}
                </label>
                <textarea
                  value={responseData.provider_response}
                  onChange={(e) => setResponseData(prev => ({ ...prev, provider_response: e.target.value }))}
                  rows="4"
                  placeholder={responseData.action === 'approve' 
                    ? "Add a message for the customer (optional)..."
                    : "Please provide a reason for rejection..."
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required={responseData.action === 'reject'}
                ></textarea>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={() => {
                  setShowResponseModal(false);
                  setResponseData({ action: '', provider_response: '', final_price: '' });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={submitStatusUpdate}
                disabled={loading || (responseData.action === 'reject' && !responseData.provider_response.trim())}
                className={`flex-1 px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  responseData.action === 'approve'
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-red-500 hover:bg-red-600'
                }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </div>
                ) : (
                  `Confirm ${responseData.action === 'approve' ? 'Approval' : 'Rejection'}`
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BookingDetailsModal;