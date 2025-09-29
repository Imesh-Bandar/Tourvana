import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Plus, Edit, Trash2, Eye, Users } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import toast from 'react-hot-toast';

export const EventListPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteEvent, setDeleteEvent] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/v1/events/manager');
      setEvents(response.data.data || []);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleteLoading(true);
      await apiClient.delete(`/api/v1/events/${deleteEvent._id}`);
      toast.success('Event deleted successfully');
      setDeleteEvent(null);
      fetchEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
      toast.error('Failed to delete event');
    } finally {
      setDeleteLoading(false);
    }
  };

  const EventCard = ({ event }) => (
    <Card hover>
      <div className="flex items-start space-x-4">
        {event.image_url && (
          <img
            src={event.image_url}
            alt={event.title}
            className="w-24 h-24 rounded-lg object-cover flex-shrink-0"
          />
        )}
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {event.title}
              </h3>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {event.description}
              </p>
              
              <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {new Date(event.event_date).toLocaleDateString()}
                </div>
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  {event.registered_count}/{event.capacity}
                </div>
                <div className="font-medium text-primary-600">
                  ${event.price}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 ml-4">
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                event.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {event.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-4">
            <div className="flex space-x-2">
              <Link to={`/event-manager/events/${event._id}/bookings`}>
                <Button size="sm" variant="ghost">
                  <Eye className="h-4 w-4 mr-1" />
                  Bookings
                </Button>
              </Link>
            </div>
            
            <div className="flex space-x-2">
              <Link to={`/event-manager/events/${event._id}/edit`}>
                <Button size="sm" variant="ghost">
                  <Edit className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setDeleteEvent(event)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Events</h1>
              <p className="text-gray-600 mt-2">
                Manage your events and track bookings
              </p>
            </div>
            <Link to="/event-manager/events/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Event
              </Button>
            </Link>
          </div>
        </div>

        {events.length > 0 ? (
          <div className="space-y-6">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Calendar}
            title="No events yet"
            description="Create your first event to start managing bookings and attracting customers."
            actionLabel="Create Event"
            onAction={() => window.location.href = '/event-manager/events/new'}
          />
        )}

        <ConfirmDialog
          isOpen={!!deleteEvent}
          onClose={() => setDeleteEvent(null)}
          onConfirm={handleDelete}
          title="Delete Event"
          message={`Are you sure you want to delete "${deleteEvent?.title}"? This action cannot be undone.`}
          confirmText="Delete"
          variant="danger"
          loading={deleteLoading}
        />
      </div>
    </div>
  );
};