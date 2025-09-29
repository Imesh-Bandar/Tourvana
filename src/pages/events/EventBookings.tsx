import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Check, X, Eye, Calendar, Users, ArrowLeft, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/api';
import { Event, Booking, User } from '@/types';
import { formatDateTime, formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

interface BookingWithUser extends Booking {
  user?: User;
  event?: Event;
}

const EventBookings: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<BookingWithUser[]>([]);
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<BookingWithUser | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBookings, setTotalBookings] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  useEffect(() => {
    loadBookings();
  }, [id, currentPage, statusFilter]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
      });

      if (statusFilter) params.set('status', statusFilter);
      if (searchQuery) params.set('search', searchQuery);

      let endpoint = '/api/v1/bookings';
      if (id) {
        endpoint = `/api/v1/bookings/event/${id}`;
        // Also load event details
        const eventResponse = await api.get(`/api/v1/events/${id}`);
        setEvent(eventResponse.data.data);
      }

      const response = await api.get(`${endpoint}?${params.toString()}`);
      const data = response.data;

      setBookings(data.data || []);
      setTotalPages(data.totalPages || 1);
      setTotalBookings(data.total || 0);
    } catch (error) {
      console.error('Failed to load bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, status: 'approved' | 'rejected' | 'cancelled') => {
    try {
      await api.put(`/api/v1/bookings/${bookingId}`, { status });
      
      toast.success(`Booking ${status} successfully`);
      loadBookings();
      setShowBookingModal(false);
    } catch (error) {
      console.error('Failed to update booking status:', error);
      toast.error('Failed to update booking status');
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    loadBookings();
  };

  const exportBookings = async () => {
    try {
      const params = new URLSearchParams();
      if (id) params.set('eventId', id);
      if (statusFilter) params.set('status', statusFilter);
      
      const response = await api.get(`/api/v1/bookings/export?${params.toString()}`, {
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `bookings-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Bookings exported successfully');
    } catch (error) {
      console.error('Failed to export bookings:', error);
      toast.error('Failed to export bookings');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge variant="success">Approved</Badge>;
      case 'pending':
        return <Badge variant="warning">Pending</Badge>;
      case 'rejected':
        return <Badge variant="error">Rejected</Badge>;
      case 'cancelled':
        return <Badge variant="default">Cancelled</Badge>;
      default:
        return <Badge variant="default">Unknown</Badge>;
    }
  };

  const renderBookingDetails = (booking: BookingWithUser) => (
    <div className="space-y-6">
      {/* Booking Information */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Booking Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Booking ID</label>
            <p className="mt-1 text-sm text-gray-900 font-mono">{booking._id}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Status</label>
            <div className="mt-1">{getStatusBadge(booking.status)}</div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Booking Date</label>
            <p className="mt-1 text-sm text-gray-900">{formatDateTime(booking.booking_date)}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Created</label>
            <p className="mt-1 text-sm text-gray-900">{formatDateTime(booking.createdAt)}</p>
          </div>
        </div>
        
        {booking.notes && (
          <div className="mt-4">
            <label className="text-sm font-medium text-gray-700">Notes</label>
            <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{booking.notes}</p>
          </div>
        )}
      </div>

      {/* Customer Information */}
      {booking.user && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Name</label>
              <p className="mt-1 text-sm text-gray-900">{booking.user.name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <p className="mt-1 text-sm text-gray-900">{booking.user.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Phone</label>
              <p className="mt-1 text-sm text-gray-900">{booking.user.phone || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Member Since</label>
              <p className="mt-1 text-sm text-gray-900">{formatDateTime(booking.user.createdAt)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Event Information */}
      {booking.event && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Event Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Event Title</label>
              <p className="mt-1 text-sm text-gray-900">{booking.event.title}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Event Date</label>
              <p className="mt-1 text-sm text-gray-900">
                {formatDateTime(booking.event.event_date)} at {booking.event.start_time}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Price</label>
              <p className="mt-1 text-sm text-gray-900">{formatCurrency(booking.event.price)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Category</label>
              <p className="mt-1 text-sm text-gray-900 capitalize">{booking.event.category}</p>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      {booking.status === 'pending' && (
        <div className="flex space-x-4 pt-4 border-t">
          <Button
            onClick={() => handleUpdateBookingStatus(booking._id, 'approved')}
            className="flex-1"
          >
            <Check className="h-4 w-4 mr-2" />
            Approve Booking
          </Button>
          <Button
            variant="destructive"
            onClick={() => handleUpdateBookingStatus(booking._id, 'rejected')}
            className="flex-1"
          >
            <X className="h-4 w-4 mr-2" />
            Reject Booking
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Button
          variant="outline"
          onClick={() => navigate(id ? '/events' : '/bookings')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {id ? 'Back to Events' : 'Back'}
        </Button>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {id && event ? `${event.title} - Bookings` : 'Event Bookings'}
            </h1>
            <p className="mt-2 text-gray-600">
              Manage event bookings and customer requests
            </p>
          </div>
          <Button onClick={exportBookings} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Event Summary */}
      {event && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <Calendar className="h-8 w-8 text-primary-600 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Event Date</p>
                <p className="font-semibold">{formatDateTime(event.event_date)}</p>
              </div>
              <div className="text-center">
                <Users className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Registered</p>
                <p className="font-semibold">{event.registered_count}/{event.capacity}</p>
              </div>
              <div className="text-center">
                <div className="h-8 w-8 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-yellow-600 font-bold">$</span>
                </div>
                <p className="text-sm text-gray-500">Price</p>
                <p className="font-semibold">{formatCurrency(event.price)}</p>
              </div>
              <div className="text-center">
                <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600 font-bold">#</span>
                </div>
                <p className="text-sm text-gray-500">Total Bookings</p>
                <p className="font-semibold">{totalBookings}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Input
                placeholder="Search by customer name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Select
              options={statusOptions}
              value={statusFilter}
              onValueChange={setStatusFilter}
              placeholder="Filter by status"
            />
          </div>
          <div className="mt-4">
            <Button onClick={handleSearch}>
              Apply Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Bookings List */}
      <Card>
        <CardHeader>
          <CardTitle>
            Bookings ({totalBookings})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Spinner size="lg" />
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState
              title="No bookings found"
              description="No bookings match your current filters."
              action={
                <Button onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('');
                  loadBookings();
                }}>
                  Clear Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div
                    key={booking._id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="font-medium text-gray-900">
                              {booking.user?.name || 'Unknown Customer'}
                            </h3>
                            {getStatusBadge(booking.status)}
                          </div>
                          <p className="text-sm text-gray-500">{booking.user?.email}</p>
                          <p className="text-sm text-gray-500">
                            Booked on {formatDateTime(booking.booking_date)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">
                            Created {formatDateTime(booking.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedBooking(booking);
                          setShowBookingModal(true);
                        }}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      {booking.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleUpdateBookingStatus(booking._id, 'approved')}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleUpdateBookingStatus(booking._id, 'rejected')}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-6">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    showInfo
                    totalItems={totalBookings}
                    itemsPerPage={10}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Booking Details Modal */}
      <Modal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        title="Booking Details"
        size="xl"
      >
        {selectedBooking && renderBookingDetails(selectedBooking)}
      </Modal>
    </div>
  );
};

export default EventBookings;