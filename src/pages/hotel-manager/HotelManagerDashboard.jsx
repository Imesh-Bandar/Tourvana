import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Hotel, Users, DollarSign, Calendar, Plus, TrendingUp } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

export const HotelManagerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalRooms: 0,
    availableRooms: 0,
    totalBookings: 0,
    monthlyRevenue: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, bookingsResponse] = await Promise.allSettled([
        apiClient.get('/api/v1/rooms/stats'),
        apiClient.get('/api/v1/rooms/bookings?limit=5'),
      ]);

      if (statsResponse.status === 'fulfilled') {
        setStats(statsResponse.value.data.data || {});
      }

      if (bookingsResponse.status === 'fulfilled') {
        setRecentBookings(bookingsResponse.value.data.data || []);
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
              <h1 className="text-3xl font-bold text-gray-900">Hotel Manager Dashboard</h1>
              <p className="text-gray-600 mt-2">
                Welcome back, {user?.name}! Here's your hotel overview.
              </p>
            </div>
            <Link to="/hotel-manager/rooms/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Room
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Rooms"
            value={stats.totalRooms}
            icon={Hotel}
            color="bg-blue-500"
          />
          <StatCard
            title="Available Rooms"
            value={stats.availableRooms}
            icon={Hotel}
            color="bg-green-500"
          />
          <StatCard
            title="Total Bookings"
            value={stats.totalBookings}
            icon={Users}
            color="bg-purple-500"
            change={12}
          />
          <StatCard
            title="Monthly Revenue"
            value={`$${stats.monthlyRevenue}`}
            icon={DollarSign}
            color="bg-yellow-500"
            change={8}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Bookings */}
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Recent Bookings</h2>
              <Link to="/hotel-manager/bookings">
                <Button size="sm" variant="outline">View All</Button>
              </Link>
            </div>
            
            <div className="space-y-4">
              {recentBookings.length > 0 ? (
                recentBookings.map((booking, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-gray-200 last:border-b-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">Room {booking.room_number || 'N/A'}</p>
                      <p className="text-sm text-gray-500">{booking.guest_name || 'Guest'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">${booking.total_amount || 0}</p>
                      <p className="text-sm text-gray-500">{booking.nights || 1} nights</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No recent bookings</p>
              )}
            </div>
          </Card>

          {/* Quick Actions */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h2>
            
            <div className="space-y-4">
              <Link to="/hotel-manager/rooms/new" className="block">
                <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <Plus className="h-5 w-5 text-blue-500 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Add New Room</p>
                      <p className="text-sm text-gray-500">Create a new room listing</p>
                    </div>
                  </div>
                </div>
              </Link>

              <Link to="/hotel-manager/rooms" className="block">
                <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <Hotel className="h-5 w-5 text-green-500 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Manage Rooms</p>
                      <p className="text-sm text-gray-500">View and edit your room listings</p>
                    </div>
                  </div>
                </div>
              </Link>

              <Link to="/hotel-manager/bookings" className="block">
                <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-purple-500 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">View Bookings</p>
                      <p className="text-sm text-gray-500">Manage reservations and check-ins</p>
                    </div>
                  </div>
                </div>
              </Link>

              <Link to="/hotel-manager/packages" className="block">
                <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <DollarSign className="h-5 w-5 text-yellow-500 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Manage Packages</p>
                      <p className="text-sm text-gray-500">Create and edit travel packages</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};