import React from 'react';
import { 
  UsersIcon, 
  UserGroupIcon, 
  MapIcon, 
  CakeIcon, 
  CalendarDaysIcon, 
  BuildingOfficeIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const UserStatsCard = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded-xl w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const roleConfig = {
    tourist: { 
      icon: UsersIcon, 
      label: 'Tourists', 
      color: 'blue',
      gradient: 'from-blue-500 to-blue-600',
      bgGradient: 'from-blue-50 to-blue-100'
    },
    tour_guide: { 
      icon: MapIcon, 
      label: 'Tour Guides', 
      color: 'green',
      gradient: 'from-green-500 to-green-600',
      bgGradient: 'from-green-50 to-green-100'
    },
    food_provider: { 
      icon: CakeIcon, 
      label: 'Food Providers', 
      color: 'orange',
      gradient: 'from-orange-500 to-orange-600',
      bgGradient: 'from-orange-50 to-orange-100'
    },
    event_manager: { 
      icon: CalendarDaysIcon, 
      label: 'Event Managers', 
      color: 'purple',
      gradient: 'from-purple-500 to-purple-600',
      bgGradient: 'from-purple-50 to-purple-100'
    },
    hotel_manager: { 
      icon: BuildingOfficeIcon, 
      label: 'Hotel Managers', 
      color: 'red',
      gradient: 'from-red-500 to-red-600',
      bgGradient: 'from-red-50 to-red-100'
    },
    admin: { 
      icon: ShieldCheckIcon, 
      label: 'Admins', 
      color: 'yellow',
      gradient: 'from-yellow-500 to-yellow-600',
      bgGradient: 'from-yellow-50 to-yellow-100'
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
            User Statistics
          </h2>
          <p className="text-gray-600 mt-1">Overview of platform users and their roles</p>
        </div>
        <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg">
          <ChartBarIcon className="h-8 w-8 text-white" />
        </div>
      </div>

      {/* Total Users Card */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-100 text-lg font-medium">Total Users</p>
            <p className="text-5xl font-bold mt-2">{stats.total || 0}</p>
            <p className="text-blue-100 mt-2">Registered on the platform</p>
          </div>
          <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
            <UserGroupIcon className="h-12 w-12 text-white" />
          </div>
        </div>
      </div>

      {/* Role Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(stats).map(([role, count]) => {
          if (role === 'total') return null;
          
          const config = roleConfig[role];
          if (!config) return null;
          
          const Icon = config.icon;
          const percentage = stats.total > 0 ? ((count / stats.total) * 100).toFixed(1) : 0;
          
          return (
            <div key={role} className={`bg-gradient-to-br ${config.bgGradient} rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}>
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 bg-gradient-to-r ${config.gradient} rounded-xl shadow-lg`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-gray-900">{count || 0}</p>
                  <p className="text-sm text-gray-600">{percentage}%</p>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{config.label}</h3>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                  <div
                    className={`h-2 rounded-full bg-gradient-to-r ${config.gradient}`}
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">
                  {count || 0} {count === 1 ? 'user' : 'users'} registered
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center justify-center p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
            <UsersIcon className="h-5 w-5 mr-3" />
            View All Users
          </button>
          <button className="flex items-center justify-center p-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-xl hover:from-yellow-600 hover:to-yellow-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
            <ClockIcon className="h-5 w-5 mr-3" />
            Pending Verifications
          </button>
          <button className="flex items-center justify-center p-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
            <ShieldCheckIcon className="h-5 w-5 mr-3" />
            Approved Providers
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserStatsCard;