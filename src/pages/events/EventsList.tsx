import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, Calendar, Users, MapPin, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import SearchBar from '@/components/ui/SearchBar';
import Select from '@/components/ui/Select';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';
import api from '@/lib/api';
import { Event } from '@/types';
import { formatDate, formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

const EventsList: React.FC = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEvents, setTotalEvents] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteModal, setDeleteModal] = useState<{ show: boolean; event: Event | null }>({
    show: false,
    event: null,
  });

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    { value: 'cultural', label: 'Cultural' },
    { value: 'adventure', label: 'Adventure' },
    { value: 'nature', label: 'Nature' },
    { value: 'food', label: 'Food & Drink' },
    { value: 'festival', label: 'Festival' },
    { value: 'workshop', label: 'Workshop' },
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
  ];

  useEffect(() => {
    loadEvents();
  }, [currentPage, categoryFilter, statusFilter]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '12',
      });

      if (categoryFilter) params.set('category', categoryFilter);
      if (statusFilter) {
        params.set('is_active', statusFilter === 'active' ? 'true' : 'false');
      }
      if (searchQuery) params.set('search', searchQuery);

      const response = await api.get(`/api/v1/events/manager?${params.toString()}`);
      const data = response.data;

      setEvents(data.data || []);
      setTotalPages(data.totalPages || 1);
      setTotalEvents(data.total || 0);
    } catch (error) {
      console.error('Failed to load events:', error);
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    loadEvents();
  };

  const handleToggleStatus = async (eventId: string, currentStatus: boolean) => {
    try {
      await api.put(`/api/v1/events/${eventId}`, {
        is_active: !currentStatus,
      });

      toast.success(`Event ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      loadEvents();
    } catch (error) {
      console.error('Failed to update event status:', error);
      toast.error('Failed to update event status');
    }
  };

  const handleToggleFeatured = async (eventId: string, currentStatus: boolean) => {
    try {
      await api.put(`/api/v1/events/${eventId}`, {
        is_featured: !currentStatus,
      });

      toast.success(`Event ${!currentStatus ? 'featured' : 'unfeatured'} successfully`);
      loadEvents();
    } catch (error) {
      console.error('Failed to update event featured status:', error);
      toast.error('Failed to update event featured status');
    }
  };

  const handleDeleteEvent = async () => {
    if (!deleteModal.event) return;

    try {
      await api.delete(`/api/v1/events/${deleteModal.event._id}`);
      toast.success('Event deleted successfully');
      setDeleteModal({ show: false, event: null });
      loadEvents();
    } catch (error) {
      console.error('Failed to delete event:', error);
      toast.error('Failed to delete event');
    }
  };

  const getStatusBadge = (event: Event) => {
    if (!event.is_active) {
      return <Badge variant="error">Inactive</Badge>;
    }
    
    const eventDate = new Date(event.event_date);
    const now = new Date();
    
    if (eventDate < now) {
      return <Badge variant="default">Past</Badge>;
    } else if (eventDate.toDateString() === now.toDateString()) {
      return <Badge variant="warning">Today</Badge>;
    } else {
      return <Badge variant="success">Active</Badge>;
    }
  };

  const renderEventCard = (event: Event) => (
    <Card key={event._id} className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        {event.image_url && (
          <img
            src={event.image_url}
            alt={event.title}
            className="w-full h-48 object-cover rounded-lg mb-4"
          />
        )}
        
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-lg line-clamp-2">{event.title}</h3>
            <div className="flex items-center space-x-1">
              {event.is_featured && <Star className="h-4 w-4 text-yellow-500 fill-current" />}
            </div>
          </div>
          
          <p className="text-gray-600 text-sm line-clamp-3">{event.description}</p>
          
          <div className="space-y-2 text-sm text-gray-500">
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2" />
              {formatDate(event.event_date)} at {event.start_time}
            </div>
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-2" />
              {event.registered_count}/{event.capacity} registered
            </div>
            <div className="flex items-center">
              <MapPin className="h-4 w-4 mr-2" />
              {event.category}
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-primary-600">
              {formatCurrency(event.price)}
            </span>
            {getStatusBadge(event)}
          </div>
          
          <div className="flex items-center space-x-2 pt-4 border-t">
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate(`/events/${event._id}/bookings`)}
            >
              <Eye className="h-4 w-4 mr-1" />
              Bookings
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate(`/events/${event._id}/edit`)}
            >
              <Edit className="h-4 w-4 mr-1" />
              Edit
            </Button>
            <Button
              size="sm"
              variant={event.is_active ? 'outline' : 'secondary'}
              onClick={() => handleToggleStatus(event._id, event.is_active)}
            >
              {event.is_active ? 'Deactivate' : 'Activate'}
            </Button>
            <Button
              size="sm"
              variant={event.is_featured ? 'warning' : 'outline'}
              onClick={() => handleToggleFeatured(event._id, event.is_featured)}
            >
              <Star className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => setDeleteModal({ show: true, event })}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Events</h1>
          <p className="mt-2 text-gray-600">
            Manage your events and bookings
          </p>
        </div>
        <Link to="/events/create">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Event
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <SearchBar
                placeholder="Search events..."
                onSearch={setSearchQuery}
                onClear={() => setSearchQuery('')}
                defaultValue={searchQuery}
              />
            </div>
            <Select
              options={categoryOptions}
              value={categoryFilter}
              onValueChange={setCategoryFilter}
              placeholder="Filter by category"
            />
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

      {/* Events Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          title="No events found"
          description="You haven't created any events yet, or no events match your filters."
          action={
            <Link to="/events/create">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Event
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map(renderEventCard)}
          </div>

          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                showInfo
                totalItems={totalEvents}
                itemsPerPage={12}
              />
            </div>
          )}
        </>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, event: null })}
        title="Delete Event"
        size="md"
      >
        {deleteModal.event && (
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to delete "{deleteModal.event.title}"? This action cannot be undone.
            </p>
            <div className="flex space-x-4">
              <Button
                variant="destructive"
                onClick={handleDeleteEvent}
                className="flex-1"
              >
                Delete Event
              </Button>
              <Button
                variant="outline"
                onClick={() => setDeleteModal({ show: false, event: null })}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default EventsList;