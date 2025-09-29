import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, UserCheck, UserX, Calendar, Hotel, Utensils, MapPin } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

export const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingVerifications: 0,
    approvedProviders: 0,
    rejectedApplications: 0,
    totalEvents: 0,
    totalHotels: 0,
    totalBookings: 0,
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, usersResponse] = await Promise.allSettled([
        apiClient.get('/api/v1/admin/stats'),
        apiClient.get('/api/v1/admin/users/recent?limit=5'),
      ]);

      if (statsResponse.status === 'fulfilled') {
        setStats(statsResponse.value.data.data || {});
      }

      if (usersResponse.status === 'fulfilled') {
        setRecentUsers(usersResponse.value.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, link }) => (
    <Card hover className="transition-transform hover:scale-105">
      <div className="flex items-center">
        <div className={`flex-shrink-0 p-3 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
      {link && (
        <div className="mt-4">
          <Link to={link}>
            <Button size="sm" variant="outline" className="w-full">
              View Details
            </Button>
          </Link>
        </div>
      )}
    </Card>
  );

  const UserRow = ({ user }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-200 last:border-b-0">
      <div className="flex items-center space-x-3">
        <div className="flex-shrink-0">
          {user.profile_picture ? (
            <img
              src={user.profile_picture}
              alt={user.name}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
              <Users className="h-5 w-5 text-gray-600" />
            </div>
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900">{user.name}</p>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
          user.verification_status === 'verified'
            ? 'bg-green-100 text-green-800'
            : user.verification_status === 'rejected'
            ? 'bg-red-100 text-red-800'
            : 'bg-yellow-100 text-yellow-800'
        }`}>
          {user.verification_status}
        </span>
        <span className="text-xs text-gray-500 capitalize">
          {user.primary_role?.replace('_', ' ')}
        </span>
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
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Manage users, providers, and platform operations
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            icon={Users}
            color="bg-blue-500"
          />
          <StatCard
            title="Pending Verifications"
            value={stats.pendingVerifications}
            icon={UserCheck}
            color="bg-yellow-500"
            link="/admin/users?status=pending"
          />
          <StatCard
            title="Approved Providers"
            value={stats.approvedProviders}
            icon={UserCheck}
            color="bg-green-500"
          />
          <StatCard
            title="Rejected Applications"
            value={stats.rejectedApplications}
            icon={UserX}
            color="bg-red-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Total Events"
            value={stats.totalEvents}
            icon={Calendar}
            color="bg-purple-500"
          />
          <StatCard
            title="Total Hotels"
            value={stats.totalHotels}
            icon={Hotel}
            color="bg-indigo-500"
          />
          <StatCard
            title="Total Bookings"
            value={stats.totalBookings}
            icon={Utensils}
            color="bg-pink-500"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Users */}
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Recent Users</h2>
              <Link to="/admin/users">
                <Button size="sm" variant="outline">View All</Button>
              </Link>
            </div>
            
            <div className="space-y-1">
              {recentUsers.length > 0 ? (
                recentUsers.map((user) => (
                  <UserRow key={user._id} user={user} />
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No recent users</p>
              )}
            </div>
          </Card>

          {/* Quick Actions */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h2>
            
            <div className="space-y-4">
              <Link to="/admin/users?status=pending" className="block">
                <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <UserCheck className="h-5 w-5 text-yellow-500 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Review Pending Verifications</p>
                      <p className="text-sm text-gray-500">
                        {stats.pendingVerifications} applications waiting for review
                      </p>
                    </div>
                  </div>
                </div>
              </Link>

              <Link to="/admin/users?provider=event_manager" className="block">
                <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-purple-500 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Manage Event Managers</p>
                      <p className="text-sm text-gray-500">Review and approve event providers</p>
                    </div>
                  </div>
                </div>
              </Link>

              <Link to="/admin/users?provider=hotel_manager" className="block">
                <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <Hotel className="h-5 w-5 text-indigo-500 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Manage Hotel Managers</p>
                      <p className="text-sm text-gray-500">Review and approve hotel providers</p>
                    </div>
                  </div>
                </div>
              </Link>

              <Link to="/admin/users?provider=tour_guide" className="block">
                <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 text-green-500 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Manage Tour Guides</p>
                      <p className="text-sm text-gray-500">Review and approve tour guide applications</p>
                    </div>
                  </div>
                </div>
              </Link>

              <Link to="/admin/users?provider=food_provider" className="block">
                <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <Utensils className="h-5 w-5 text-pink-500 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Manage Food Providers</p>
                      <p className="text-sm text-gray-500">Review and approve restaurant applications</p>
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