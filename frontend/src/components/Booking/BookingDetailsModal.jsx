import React, { useState } from 'react';
import {
  XMarkIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  DocumentArrowDownIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { formatBookingDate, formatBookingTime, getBookingStatusConfig, generateBookingReference } from '../../utils/bookingHelpers';
import { generateBookingPDF } from '../../utils/pdfGenerator';
import toast from 'react-hot-toast';

/**
 * BookingDetailsModal Component
 * 
 * A reusable modal for viewing detailed booking information.
 * Supports both tourist and provider views with PDF download capability.
 * 
 * Props:
 * - booking: Booking object to display
 * - onClose: Function to close the modal
 * - userRole: 'tourist' or 'provider' to customize view
 * - onAction: Optional callback for actions (approve, reject, cancel)
 */
const BookingDetailsModal = ({ 
  booking, 
  onClose, 
  userRole = 'tourist',
  onAction = null 
}) => {
  const [downloading, setDownloading] = useState(false);

  if (!booking) return null;

  const statusConfig = getBookingStatusConfig(booking.status);
  const bookingRef = generateBookingReference(booking._id);

  // Handle PDF download
  const handleDownloadPDF = async () => {
    try {
      setDownloading(true);
      await generateBookingPDF(booking, userRole);
      toast.success('PDF downloaded successfully!');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to download PDF');
    } finally {
      setDownloading(false);
    }
  };

  // Handle action buttons
  const handleAction = (action) => {
    if (onAction) {
      onAction(action, booking);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Modal Header */}
        <div className="sticky top-0 bg-gradient-to-r from-orange-500 to-pink-500 text-white px-6 py-4 z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Booking Details</h2>
              <p className="text-orange-100 text-sm mt-1">
                Reference: <span className="font-semibold">{bookingRef}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleDownloadPDF}
                disabled={downloading}
                className="flex items-center gap-2 px-4 py-2 bg-white text-orange-600 rounded-lg hover:bg-orange-50 transition-colors disabled:opacity-50"
                title="Download as PDF"
              >
                {downloading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-600"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    <DocumentArrowDownIcon className="w-5 h-5" />
                    Download PDF
                  </>
                )}
              </button>
              <button
                onClick={onClose}
                className="text-white hover:text-orange-100 transition-colors"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Modal Content */}
        <div className="px-6 py-6 space-y-6">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold border ${statusConfig.color}`}>
              <span className="mr-2 text-lg">{statusConfig.icon}</span>
              {statusConfig.label}
            </span>
            <span className="text-sm text-gray-500">
              Created: {formatBookingDate(booking.createdAt || booking.created_at)}
            </span>
          </div>

          {/* Customer/Tourist Information */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <UserIcon className="w-5 h-5 mr-2 text-orange-500" />
              {userRole === 'provider' ? 'Customer Information' : 'Your Information'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start">
                <UserIcon className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                <div>
                  <div className="text-xs text-gray-500 mb-1">Full Name</div>
                  <div className="font-medium text-gray-900">{booking.contact_name}</div>
                </div>
              </div>
              <div className="flex items-start">
                <EnvelopeIcon className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                <div>
                  <div className="text-xs text-gray-500 mb-1">Email</div>
                  <div className="font-medium text-gray-900">{booking.contact_email}</div>
                </div>
              </div>
              <div className="flex items-start">
                <PhoneIcon className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                <div>
                  <div className="text-xs text-gray-500 mb-1">Phone</div>
                  <div className="font-medium text-gray-900">{booking.contact_phone}</div>
                </div>
              </div>
              {userRole === 'tourist' && booking.provider_id && (
                <div className="flex items-start">
                  <CheckCircleIcon className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Provider</div>
                    <div className="font-medium text-gray-900">
                      {booking.provider_id.name || 'N/A'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Service Details */}
          <div className="bg-blue-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <InformationCircleIcon className="w-5 h-5 mr-2 text-blue-600" />
              Service Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <CalendarIcon className="w-5 h-5 text-blue-500 mr-2" />
                  <span className="text-xs text-gray-500">Booking Date</span>
                </div>
                <div className="font-semibold text-gray-900">
                  {formatBookingDate(booking.booking_date)}
                </div>
              </div>

              {booking.start_time && (
                <div className="bg-white rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <ClockIcon className="w-5 h-5 text-blue-500 mr-2" />
                    <span className="text-xs text-gray-500">Time</span>
                  </div>
                  <div className="font-semibold text-gray-900">
                    {formatBookingTime(booking.start_time)}
                    {booking.end_time && ` - ${formatBookingTime(booking.end_time)}`}
                  </div>
                </div>
              )}

              <div className="bg-white rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <UserIcon className="w-5 h-5 text-blue-500 mr-2" />
                  <span className="text-xs text-gray-500">Guests</span>
                </div>
                <div className="font-semibold text-gray-900">
                  {booking.number_of_people} {booking.number_of_people === 1 ? 'person' : 'people'}
                </div>
              </div>
            </div>

            {booking.location && (
              <div className="mt-4 bg-white rounded-lg p-4">
                <div className="flex items-start">
                  <MapPinIcon className="w-5 h-5 text-blue-500 mr-3 mt-0.5" />
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Location</div>
                    <div className="font-medium text-gray-900">{booking.location}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Special Requests */}
          {booking.special_requests && (
            <div className="bg-purple-50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                <ChatBubbleLeftRightIcon className="w-5 h-5 mr-2 text-purple-600" />
                Special Requests
              </h3>
              <p className="text-gray-700 whitespace-pre-wrap">{booking.special_requests}</p>
            </div>
          )}

          {/* Provider Response */}
          {booking.provider_response && booking.status !== 'pending' && (
            <div className={`rounded-xl p-6 ${
              booking.status === 'approved' ? 'bg-green-50' : 
              booking.status === 'rejected' ? 'bg-red-50' : 
              'bg-gray-50'
            }`}>
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                <ChatBubbleLeftRightIcon className={`w-5 h-5 mr-2 ${
                  booking.status === 'approved' ? 'text-green-600' : 
                  booking.status === 'rejected' ? 'text-red-600' : 
                  'text-gray-600'
                }`} />
                Provider Response
              </h3>
              <p className="text-gray-700 mb-2">{booking.provider_response}</p>
              {booking.response_date && (
                <p className="text-xs text-gray-500">
                  Responded on {formatBookingDate(booking.response_date)}
                </p>
              )}
            </div>
          )}

          {/* Pricing Information */}
          <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <CurrencyDollarIcon className="w-5 h-5 mr-2 text-orange-600" />
              Pricing
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Estimated Price</span>
                <span className="font-semibold text-gray-900">
                  ${(booking.estimated_price || 0).toFixed(2)}
                </span>
              </div>
              
              {booking.final_price && booking.final_price !== booking.estimated_price && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Final Price</span>
                  <span className="font-semibold text-orange-600">
                    ${(booking.final_price || 0).toFixed(2)}
                  </span>
                </div>
              )}
              
              <div className="pt-3 border-t-2 border-orange-200">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-gray-900">Total Amount</span>
                  <span className="text-2xl font-bold text-orange-600">
                    ${(booking.final_price || booking.estimated_price || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Service Details - Provider Specific Info */}
          {booking.service_details && Object.keys(booking.service_details).length > 0 && (
            <div className="bg-indigo-50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Additional Service Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(booking.service_details).map(([key, value]) => (
                  value && (
                    <div key={key} className="bg-white rounded-lg p-3">
                      <div className="text-xs text-gray-500 mb-1 capitalize">
                        {key.replace(/_/g, ' ')}
                      </div>
                      <div className="font-medium text-gray-900">
                        {Array.isArray(value) ? value.join(', ') : value.toString()}
                      </div>
                    </div>
                  )
                ))}
              </div>
            </div>
          )}

          {/* Payment Status */}
          {booking.payment_status && (
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
              <div className="flex items-center">
                <InformationCircleIcon className="w-5 h-5 text-yellow-600 mr-2" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">
                    Payment Status: <span className="capitalize">{booking.payment_status}</span>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
          <div className="text-sm text-gray-500">
            Booking created on {formatBookingDate(booking.createdAt || booking.created_at, { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingDetailsModal;
