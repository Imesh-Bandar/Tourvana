// src/components/hotel/BookingDetailsModal.jsx
// Purpose: read-only details + workflow buttons (accept/reject/check-in/check-out)

import React from 'react';

const BookingDetailsModal = ({
  isOpen,
  booking,
  onClose,
  onAccept,
  onReject,
  onCheckIn,
  onCheckOut,
}) => {
  if (!isOpen || !booking) return null;

  const formatDate = (d) => {
    if (!d) return '-';
    const dt = new Date(d);
    return isNaN(dt.getTime()) ? '-' : dt.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-start mb-6">
          <h2 className="text-2xl font-bold">Booking Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Booking Number</label>
              <p className="text-lg font-semibold">{booking.booking_number || booking._id}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Status</label>
              <p className="text-lg font-semibold">{booking.status}</p>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Guest</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Name</label>
                <p>{booking.primary_guest?.name || booking.user_id?.name || booking.tourist_id?.name || '-'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p>{booking.primary_guest?.email || booking.user_id?.email || booking.tourist_id?.email || '-'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Guests</label>
                <p>{booking.number_of_guests ?? booking.max_people ?? '-'}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Stay</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Check-in</label>
                <p>{formatDate(booking.check_in_date || booking.start_date)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Check-out</label>
                <p>{formatDate(booking.check_out_date || booking.end_date)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Nights</label>
                <p>{booking.number_of_nights || '-'}</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between mb-2">
              <span>Total Amount</span>
              <span className="font-semibold">${Number(booking.total_amount || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span>Service Charges</span>
              <span className="font-semibold">${Number(booking.service_charges || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span>Tax</span>
              <span className="font-semibold">${Number(booking.tax || 0).toFixed(2)}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button onClick={onClose} className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">
              Close
            </button>

            {booking.status === 'pending' && (
              <>
                <button
                  onClick={onAccept}
                  className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                >
                  Accept
                </button>
                <button
                  onClick={onReject}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  Reject
                </button>
              </>
            )}

            {booking.status === 'confirmed' && (
              <button
                onClick={onCheckIn}
                className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
              >
                Check In
              </button>
            )}

            {booking.status === 'checked_in' && (
              <button
                onClick={onCheckOut}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                Check Out
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetailsModal;
