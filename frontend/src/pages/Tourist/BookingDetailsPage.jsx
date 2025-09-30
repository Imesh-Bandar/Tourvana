import React, { useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  XCircleIcon,
  StarIcon,
} from '@heroicons/react/24/outline';

const BookingDetailsPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const booking = location.state?.booking;

  if (!booking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <p className="text-gray-600 mb-4">Booking not found.</p>
        <button onClick={() => navigate(-1)} className="px-6 py-2 bg-orange-500 text-white rounded-lg">Back</button>
      </div>
    );
  }

  const getStatusBadgeClass = (status) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
    if (['pending'].includes(status)) return `${baseClass} bg-yellow-100 text-yellow-800`;
    if (['confirmed', 'preparing', 'ready'].includes(status)) return `${baseClass} bg-blue-100 text-blue-800`;
    if (['in_progress', 'checked_in', 'out_for_delivery'].includes(status)) return `${baseClass} bg-purple-100 text-purple-800`;
    if (['completed', 'delivered', 'checked_out'].includes(status)) return `${baseClass} bg-green-100 text-green-800`;
    if (['cancelled', 'rejected'].includes(status)) return `${baseClass} bg-red-100 text-red-800`;
    return `${baseClass} bg-gray-100 text-gray-800`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <span>{booking.icon}</span>
              {booking.label}
            </h2>
            <p className="text-gray-600 mt-1">
              Booking ID: {booking.booking_number || booking.order_number || booking._id}
            </p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-gray-500">Status</label>
            <p>
              <span className={getStatusBadgeClass(booking.status)}>{booking.status}</span>
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-500">Total Amount</label>
            <p className="text-3xl font-bold text-orange-600">
              ${booking.total_amount?.toFixed(2) || '0.00'}
            </p>
          </div>

          {booking.special_requests && (
            <div>
              <label className="text-sm font-medium text-gray-500">Special Requests</label>
              <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                {booking.special_requests}
              </p>
            </div>
          )}

          {/* Additional details can be added here */}
        </div>
      </div>
    </div>
  );
};

export default BookingDetailsPage;