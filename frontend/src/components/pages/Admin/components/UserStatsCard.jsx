import React from 'react';

const UserStatsCard = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const roleIcons = {
    tourist: '🏖️',
    tour_guide: '🗺️',
    food_provider: '🍽️',
    event_manager: '🎉',
    hotel_manager: '🏨',
    admin: '👑'
  };

  const roleLabels = {
    tourist: 'Tourists',
    tour_guide: 'Tour Guides',
    food_provider: 'Food Providers',
    event_manager: 'Event Managers',
    hotel_manager: 'Hotel Managers',
    admin: 'Admins'
  };

  const roleColors = {
    tourist: 'bg-blue-500',
    tour_guide: 'bg-green-500',
    food_provider: 'bg-orange-500',
    event_manager: 'bg-purple-500',
    hotel_manager: 'bg-red-500',
    admin: 'bg-yellow-500'
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">User Statistics</h2>
        <div className="text-2xl">📊</div>
      </div>

      {/* Total Users */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Users</p>
            <p className="text-3xl font-bold text-gray-900">{stats.total || 0}</p>
          </div>
          <div className="text-4xl">👥</div>
        </div>
      </div>

      {/* Role Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(stats).map(([role, count]) => {
          if (role === 'total') return null;
          
          return (
            <div key={role} className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-lg">{roleIcons[role] || '👤'}</span>
                    <p className="text-sm font-medium text-gray-600">
                      {roleLabels[role] || role}
                    </p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{count || 0}</p>
                </div>
                <div className={`w-3 h-12 rounded-full ${roleColors[role] || 'bg-gray-400'}`}></div>
              </div>
              
              {/* Percentage */}
              {stats.total > 0 && (
                <div className="mt-2">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{((count / stats.total) * 100).toFixed(1)}% of total</span>
                  </div>
                  <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${roleColors[role] || 'bg-gray-400'}`}
                      style={{ width: `${(count / stats.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center justify-center p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">
            <span className="mr-2">👥</span>
            View All Users
          </button>
          <button className="flex items-center justify-center p-3 bg-yellow-50 text-yellow-700 rounded-lg hover:bg-yellow-100 transition-colors">
            <span className="mr-2">⏳</span>
            Pending Verifications
          </button>
          <button className="flex items-center justify-center p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">
            <span className="mr-2">✅</span>
            Approved Providers
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserStatsCard;