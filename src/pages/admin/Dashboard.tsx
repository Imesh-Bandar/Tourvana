import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, UserCheck, UserX, Calendar, Hotel, MapPin, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import api from '@/lib/api';
import { User } from '@/types';

interface DashboardStats {
  totalUsers: number;
  pendingApprovals: number;
  approvedProviders: number;
  rejectedUsers: number;
  totalEvents: number;
  totalBookings: number;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    pendingApprovals: 0,
    approvedProviders: 0,
    rejectedUsers: 0,
    totalEvents: 0,
    totalBookings: 0,
  });
  const [recentUsers, setRecentUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load pending users
      const pendingResponse = await api.get('/api/v1/admin/users/pending-verification');
      const pendingUsers = pendingResponse.data.data || [];
      
      // Load recent users (mock data for now)
      setRecentUsers(pendingUsers.slice(0, 5));
      
      // Calculate stats
      setStats({
        totalUsers: 150, // Mock data
        pendingApprovals: pendingUsers.length,
        approvedProviders: 45, // Mock data
        rejectedUsers: 5, // Mock data
        totalEvents: 25, // Mock data
        totalBookings: 120, // Mock data
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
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
      default:
        return <Badge variant="default">Unknown</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    const roleLabels: { [key: string]: string } = {
      event_manager: 'Event Manager',
      hotel_manager: 'Hotel Manager',
      food_provider: 'Food Provider',
      tour_guide: 'Tour Guide',
      customer: 'Customer',
    };

    return (
      <Badge variant="info" size="sm">
        {roleLabels[role] || role}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Monitor and manage the Tourvana platform
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UserCheck className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Pending Approvals</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingApprovals}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UserCheck className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Approved Providers</p>
                <p className="text-2xl font-bold text-gray-900">{stats.approvedProviders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UserX className="h-8 w-8 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Rejected Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.rejectedUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Calendar className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Events</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalEvents}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-8 w-8 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Bookings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalBookings}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Users Requiring Approval */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Users Requiring Approval</CardTitle>
              <Link to="/admin/users">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentUsers.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                No users pending approval
              </p>
            ) : (
              <div className="space-y-4">
                {recentUsers.map((user) => (
                  <div
                    key={user._id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div>
                          <h3 className="font-medium text-gray-900">{user.name}</h3>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 mt-2">
                        {getRoleBadge(user.primary_role)}
                        {getStatusBadge(user.verification_status)}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Link to="/admin/users" className="block">
                <div className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <Users className="h-8 w-8 text-blue-600 mr-4" />
                  <div>
                    <h3 className="font-medium text-gray-900">Manage Users</h3>
                    <p className="text-sm text-gray-500">
                      Approve or reject user registrations
                    </p>
                  </div>
                </div>
              </Link>

              <Link to="/admin/providers" className="block">
                <div className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <Hotel className="h-8 w-8 text-green-600 mr-4" />
                  <div>
                    <h3 className="font-medium text-gray-900">Provider Verification</h3>
                    <p className="text-sm text-gray-500">
                      Verify provider documents and credentials
                    </p>
                  </div>
                </div>
              </Link>

              <Link to="/admin/reports" className="block">
                <div className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <TrendingUp className="h-8 w-8 text-purple-600 mr-4" />
                  <div>
                    <h3 className="font-medium text-gray-900">View Reports</h3>
                    <p className="text-sm text-gray-500">
                      Platform analytics and performance metrics
                    </p>
                  </div>
                </div>
              </Link>

              <Link to="/admin/settings" className="block">
                <div className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <MapPin className="h-8 w-8 text-red-600 mr-4" />
                  <div>
                    <h3 className="font-medium text-gray-900">Platform Settings</h3>
                    <p className="text-sm text-gray-500">
                      Configure platform settings and preferences
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;