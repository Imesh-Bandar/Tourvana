import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import StartChatButton from '../../components/Chat/StartChatButton';
import {
  CalendarIcon,
  MapPinIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  PencilIcon,
  TrashIcon,
  ArrowLeftIcon,
  PhoneIcon,
  EnvelopeIcon,
  StarIcon
} from '@heroicons/react/24/outline';

const BookingDetailsPage = () => {
  const { type, id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    fetchBookingDetails();
  }, [type, id]);

  const fetchBookingDetails = async () => {
    try {
      setLoading(true);
      let response;

      switch (type) {
        case 'tour':
          response = await api.tourGuideBooking.getBookingDetails(id);
          break;
        case 'event':
          response = await api.eventBooking.getBookingDetails(id);
          break;
        case 'food':
          response = await api.foodBooking.getBookingDetails(id);
          break;
        case 'hotel':
          response = await api.hotelBooking.getBookingDetails(id);
          break;
        default:
          throw new Error('Invalid booking type');
      }

      if (response.success) {
        setBooking({ ...response.data.booking, type });
        setEditForm(response.data.booking);
      }
    } catch (error) {
      console.error('Error fetching booking details:', error);
      alert('Failed to load booking details');
      navigate('/bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setEditing(true);
  };

  const handleSaveEdit = async () => {
    try {
      let response;
      const updateData = {
        special_requests: editForm.special_requests,
        // Add other editable fields based on booking type
      };

      switch (type) {
        case 'tour':
          // For tours, we can update special requests and traveler info
          updateData.travelers = editForm.travelers;
          updateData.language_preference = editForm.language_preference;
          response = await api.tourGuideBooking.updateBookingStatus(id, updateData);
          break;
        case 'event':
          updateData.number_of_tickets = editForm.number_of_tickets;
          response = await api.eventBooking.updateStatus(id, updateData);
          break;
        case 'food':
          // Food orders typically can't be edited after creation
          response = await api.foodBooking.updateStatus(id, updateData);
          break;
        case 'hotel':
          updateData.number_of_guests = editForm.number_of_guests;
          updateData.number_of_rooms = editForm.number_of_rooms;
          response = await api.hotelBooking.updateStatus(id, updateData);
          break;
      }

      if (response.success) {
        alert('Booking updated successfully');
        setEditing(false);
        fetchBookingDetails();
      }
    } catch (error) {
      console.error('Error updating booking:', error);
      alert('Failed to update booking: ' + error.message);
    }
  };

  const handleCancelEdit = () => {
    setEditForm(booking);
    setEditing(false);
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
      return;
    }

    try {
      let response;
      const cancelData = { cancellation_reason: 'Cancelled by customer' };

      switch (type) {
        case 'tour':
          response = await api.tourGuideBooking.cancelBooking(id, cancelData);
          break;
        case 'event':
          response = await api.eventBooking.cancelBooking(id, cancelData);
          break;
        case 'food':
          response = await api.foodBooking.cancelBooking(id, cancelData);
          break;
        case 'hotel':
          response = await api.hotelBooking.cancelBooking(id, cancelData);
          break;
      }

      if (response.success) {
        alert('Booking cancelled successfully');
        navigate('/bookings');
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      alert('Failed to cancel booking: ' + error.message);
    }
  };

  const getStatusBadge = (status) => {
    const baseClass = 'px-4 py-2 rounded-full text-sm font-semibold inline-flex items-center gap-2';
    switch (status) {
      case 'pending':
        return <span className={`${baseClass} bg-yellow-100 text-yellow-800`}>
          <ClockIcon className="w-5 h-5" /> Pending
        </span>;
      case 'confirmed':
        return <span className={`${baseClass} bg-green-100 text-green-800`}>
          <CheckCircleIcon className="w-5 h-5" /> Confirmed
        </span>;
      case 'completed':
        return <span className={`${baseClass} bg-blue-100 text-blue-800`}>
          <CheckCircleIcon className="w-5 h-5" /> Completed
        </span>;
      case 'cancelled':
      case 'rejected':
        return <span className={`${baseClass} bg-red-100 text-red-800`}>
          <XCircleIcon className="w-5 h-5" /> {status === 'cancelled' ? 'Cancelled' : 'Rejected'}
        </span>;
      case 'in_progress':
        return <span className={`${baseClass} bg-purple-100 text-purple-800`}>
          <ClockIcon className="w-5 h-5" /> In Progress
        </span>;
      default:
        return <span className={`${baseClass} bg-gray-100 text-gray-800`}>{status}</span>;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const canEdit = () => {
    return booking && ['pending', 'confirmed'].includes(booking.status);
  };

  const canCancel = () => {
    return booking && ['pending', 'confirmed'].includes(booking.status);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking Not Found</h2>
          <button
            onClick={() => navigate('/bookings')}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Back to Bookings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/bookings')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back to Bookings
        </button>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {type.charAt(0).toUpperCase() + type.slice(1)} Booking Details
            </h1>
            <p className="text-gray-600">Booking ID: {booking.booking_number || booking.order_number}</p>
          </div>

          <div className="flex items-center gap-3">
            {getStatusBadge(booking.status)}
            {canEdit() && !editing && (
              <button
                onClick={handleEdit}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                <PencilIcon className="w-5 h-5" />
                Edit
              </button>
            )}
            {canCancel() && (
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                <TrashIcon className="w-5 h-5" />
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Booking Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <CalendarIcon className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Date</p>
                  <p className="font-medium">
                    {formatDate(booking.start_date || booking.check_in_date || booking.booking_date)}
                  </p>
                </div>
              </div>

              {booking.end_date && (
                <div className="flex items-center gap-3">
                  <CalendarIcon className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">End Date</p>
                    <p className="font-medium">{formatDate(booking.end_date || booking.check_out_date)}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <MapPinIcon className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Location</p>
                  <p className="font-medium">{booking.destination || booking.location || 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <UserGroupIcon className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">
                    {type === 'tour' ? 'Travelers' : type === 'event' ? 'Tickets' : type === 'hotel' ? 'Guests' : 'Items'}
                  </p>
                  <p className="font-medium">
                    {booking.number_of_people || booking.number_of_tickets || booking.number_of_guests || booking.items?.length || 1}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <CurrencyDollarIcon className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Total Amount</p>
                  <p className="font-medium text-lg">${(booking.total_amount || 0).toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Special Requests */}
          {(booking.special_requests || editing) && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Special Requests</h2>
              {editing ? (
                <textarea
                  value={editForm.special_requests || ''}
                  onChange={(e) => setEditForm({ ...editForm, special_requests: e.target.value })}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-orange-500"
                  rows="4"
                  placeholder="Enter any special requests..."
                />
              ) : (
                <p className="text-gray-700">{booking.special_requests || 'No special requests'}</p>
              )}
            </div>
          )}

          {/* Tour-specific details */}
          {type === 'tour' && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Tour Details</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Language Preference</p>
                  {editing ? (
                    <select
                      value={editForm.language_preference || 'English'}
                      onChange={(e) => setEditForm({ ...editForm, language_preference: e.target.value })}
                      className="mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="English">English</option>
                      <option value="Spanish">Spanish</option>
                      <option value="French">French</option>
                      <option value="German">German</option>
                    </select>
                  ) : (
                    <p className="font-medium">{booking.language_preference || 'English'}</p>
                  )}
                </div>

                {booking.travelers && booking.travelers.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Travelers</p>
                    <div className="space-y-2">
                      {booking.travelers.map((traveler, index) => (
                        <div key={index} className="p-3 bg-gray-50 rounded-lg">
                          <p className="font-medium">{traveler.name}</p>
                          {traveler.age && <p className="text-sm text-gray-600">Age: {traveler.age}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Edit Actions */}
          {editing && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex gap-3">
                <button
                  onClick={handleSaveEdit}
                  className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                >
                  Save Changes
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Provider Information */}
          {(booking.tour_guide_id || booking.provider_id || booking.hotel_id || booking.event_manager_id) && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Provider Information</h2>

              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-medium">
                    {booking.tour_guide_id?.name || booking.provider_id?.name || booking.hotel_id?.name || booking.event_manager_id?.name || 'N/A'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <EnvelopeIcon className="w-4 h-4 text-gray-400" />
                  <p className="text-sm">
                    {booking.tour_guide_id?.email || booking.provider_id?.email || booking.hotel_id?.email || booking.event_manager_id?.email || 'N/A'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <PhoneIcon className="w-4 h-4 text-gray-400" />
                  <p className="text-sm">
                    {booking.tour_guide_id?.contact_number || booking.provider_id?.contact_number || booking.hotel_id?.contact_number || booking.event_manager_id?.contact_number || 'N/A'}
                  </p>
                </div>

                {/* Chat with Provider Button */}
                <div className="pt-3 border-t border-gray-200">
                  <StartChatButton
                    providerId={
                      booking.tour_guide_id?._id ||
                      booking.provider_id?._id ||
                      booking.hotel_id?._id ||
                      booking.event_manager_id?._id ||
                      booking.tour_guide_id ||
                      booking.provider_id ||
                      booking.hotel_id ||
                      booking.event_manager_id
                    }
                    providerName={
                      booking.tour_guide_id?.name ||
                      booking.provider_id?.business_name ||
                      booking.provider_id?.name ||
                      booking.hotel_id?.hotel_name ||
                      booking.hotel_id?.name ||
                      booking.event_manager_id?.organization_name ||
                      booking.event_manager_id?.name ||
                      'Provider'
                    }
                    variant="default"
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Booking Timeline */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Booking Timeline</h2>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div>
                  <p className="font-medium">Booking Created</p>
                  <p className="text-sm text-gray-600">{formatDate(booking.createdAt)}</p>
                </div>
              </div>

              {booking.confirmation_date && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium">Confirmed</p>
                    <p className="text-sm text-gray-600">{formatDate(booking.confirmation_date)}</p>
                  </div>
                </div>
              )}

              {booking.cancellation_date && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium">Cancelled</p>
                    <p className="text-sm text-gray-600">{formatDate(booking.cancellation_date)}</p>
                    {booking.cancellation_reason && (
                      <p className="text-xs text-gray-500 mt-1">{booking.cancellation_reason}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>

            <div className="space-y-3">
              <button
                onClick={() => navigate('/bookings')}
                className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                View All Bookings
              </button>

              {booking.status === 'completed' && (
                <button
                  onClick={() => navigate(`/review/${type}/${booking._id}`)}
                  className="w-full px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                >
                  Leave Review
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetailsPage;