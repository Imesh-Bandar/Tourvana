import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle, XCircle, Users, Calendar, Mail } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import toast from 'react-hot-toast';

export const EventBookingsPage = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionBooking, setActionBooking] = useState(null);
  const [actionType, setActionType] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchEventAndBookings();
    }
  }, [id]);

  const fetchEventAndBookings = async () => {
    try {
      setLoading(true);
      const [eventResponse, bookingsResponse] = await Promise.allSettled([
        apiClient.get(`/api/v1/events/${id}`),
        apiClient.get(`/api/v1/bookings/event/${id}`),
      ]);

      if (eventResponse.status === 'fulfilled') {
        setEvent(eventResponse.value.data.data);
      }

      if (bookingsResponse.status === 'fulfilled') {
        setBookings(bookingsResponse.value.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load event bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleBookingAction = (booking, action) => {
    setActionBooking(booking);
    setActionType(action);
  };

  const confirmAction = async () => {
    try {
      setActionLoading(true);
      const status = actionType === 'approve' ? 'approved' : 'rejected';
      
      await apiClient.put(`/api/v1/bookings/${actionBooking._id}`, {
        status,
      });

      toast.success(`Booking ${status} successfully`);
      setActionBooking(null);
      fetchEventAndBookings();
    } catch (error) {
      console.error(`Error ${actionType}ing booking:`, error);
      toast.error(`Failed to ${actionType} booking`);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const BookingCard = ({ booking }) => (
    <Card>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            {booking.user?.profile_picture ? (
              <img
                src={booking.user.profile_picture}
                alt={booking.user.name}
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : (
              <div className="h-12 w-12 rounded-full bg-gray-300 flex items-center justify-center">
                <Users className="h-6 w-6 text-gray-600" />
              </div>
            )}
          </div>
          
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">
              {booking.user?.name || 'Unknown User'}
            </h3>
            <div className="flex items-center text-sm text-gray-600 mt-1">
              <Mail className="h-4 w-4 mr-1" />
              {booking.user?.email}
            </div>
            <div className="flex items-center text-sm text-gray-600 mt-1">
              <Calendar className="h-4 w-4 mr-1" />
              Booked on {new Date(booking.booking_date).toLocaleDateString()}
            </div>
            <div className="text-sm font-medium text-primary-600 mt-1">
              ${booking.total_amount}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
            {booking.status}
          </span>
          
          {booking.status === 'pending' && (
            <div className="flex space-x-2">
              <Button
                size="sm"
                onClick={() => handleBookingAction(booking, 'approve')}
                className="text-green-600 hover:text-green-700"
              >
                <CheckCircle className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleBookingAction(booking, 'reject')}
                className="text-red-600 hover:text-red-700"
              >
                <XCircle className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Event Header */}
        {event && (
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">{event.title}</h1>
            <div className="flex items-center space-x-4 mt-2 text-gray-600">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                {new Date(event.event_date).toLocaleDateString()}
              </div>
              <div className="flex items-center">
                <Users className="h-4 w-4 mr-1" />
                {event.registered_count}/{event.capacity} attendees
              </div>
            </div>
          </div>
        )}

        {/* Bookings Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {bookings.length}
              </p>
              <p className="text-sm text-gray-600">Total Bookings</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {bookings.filter(b => b.status === 'approved').length}
              </p>
              <p className="text-sm text-gray-600">Approved</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">
                {bookings.filter(b => b.status === 'pending').length}
              </p>
              <p className="text-sm text-gray-600">Pending</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">
                {bookings.filter(b => b.status === 'rejected').length}
              </p>
              <p className="text-sm text-gray-600">Rejected</p>
            </div>
          </Card>
        </div>

        {/* Bookings List */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Bookings</h2>
          
          {bookings.length > 0 ? (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <BookingCard key={booking._id} booking={booking} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title="No bookings yet"
              description="When people book this event, they'll appear here."
            />
          )}
        </div>

        {/* Confirm Dialog */}
        <ConfirmDialog
          isOpen={!!actionBooking}
          onClose={() => setActionBooking(null)}
          onConfirm={confirmAction}
          title={`${actionType === 'approve' ? 'Approve' : 'Reject'} Booking`}
          message={`Are you sure you want to ${actionType} this booking?`}
          confirmText={actionType === 'approve' ? 'Approve' : 'Reject'}
          variant={actionType === 'approve' ? 'primary' : 'danger'}
          loading={actionLoading}
        />
      </div>
    </div>
  );
};