import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, DollarSign, TrendingUp, Plus, Eye } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

export const EventManagerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalEvents: 0,
    upcomingEvents: 0,
    totalBookings: 0,
    totalRevenue: 0,
  });
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, eventsResponse] = await Promise.allSettled([
        apiClient.get('/api/v1/events/stats'),
        apiClient.get('/api/v1/events/manager?limit=5'),
      ]);

      if (statsResponse.status === 'fulfilled') {
        setStats(statsResponse.value.data.data || {});
      }

      if (eventsResponse.status === 'fulfilled') {
        setRecentEvents(eventsResponse.value.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, change }) => (
    <Card>
      <div className="flex items-center">
        <div className={`flex-shrink-0 p-3 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change && (
            <p className="text-sm text-green-600 flex items-center">
              <TrendingUp className="h-4 w-4 mr-1" />
              +{change}% from last month
            </p>
          )}
        </div>
      </div>
    </Card>
  );

  const EventRow = ({ event }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-200 last:border-b-0">
      <div className="flex items-center space-x-3">
        {event.image_url && (
          <img
            src={event.image_url}
            alt={event.title}
            className="h-12 w-12 rounded-lg object-cover"
          />
        )}
        <div>
          <p className="text-sm font-medium text-gray-900">{event.title}</p>
          <p className="text-sm text-gray-500">
            {new Date(event.event_date).toLocaleDateString()} • {event.registered_count}/{event.capacity} attendees
          </p>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
          event.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {event.is_active ? 'Active' : 'Inactive'}
        </span>
        <Link to={`/event-manager/events/${event._id}/bookings`}>
          <Button size="sm" variant="ghost">
            <Eye className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Event Manager Dashboard</h1>
              <p className="text-gray-600 mt-2">
                Welcome back, {user?.name}! Here's your event overview.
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

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Events"
            value={stats.totalEvents}
            icon={Calendar}
            color="bg-blue-500"
            change={12}
          />
          <StatCard
            title="Upcoming Events"
            value={stats.upcomingEvents}
            icon={Calendar}
            color="bg-green-500"
          />
          <StatCard
            title="Total Bookings"
            value={stats.totalBookings}
            icon={Users}
            color="bg-purple-500"
            change={8}
          />
          <StatCard
            title="Total Revenue"
            value={`$${stats.totalRevenue}`}
            icon={DollarSign}
            color="bg-yellow-500"
            change={15}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Events */}
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Recent Events</h2>
              <Link to="/event-manager/events">
                <Button size="sm" variant="outline">View All</Button>
              </Link>
            </div>
            
            <div className="space-y-1">
              {recentEvents.length > 0 ? (
                recentEvents.map((event) => (
                  <EventRow key={event._id} event={event} />
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No events yet</p>
              )}
            </div>
          </Card>

          {/* Quick Actions */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h2>
            
            <div className="space-y-4">
              <Link to="/event-manager/events/new" className="block">
                <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <Plus className="h-5 w-5 text-blue-500 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Create New Event</p>
                      <p className="text-sm text-gray-500">Start planning your next event</p>
                    </div>
                  </div>
                </div>
              </Link>

              <Link to="/event-manager/events" className="block">
                <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-green-500 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Manage Events</p>
                      <p className="text-sm text-gray-500">View and edit your existing events</p>
                    </div>
                  </div>
                </div>
              </Link>

              <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center">
                  <Users className="h-5 w-5 text-purple-500 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">Booking Management</p>
                    <p className="text-sm text-gray-500">Review and manage event bookings</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};