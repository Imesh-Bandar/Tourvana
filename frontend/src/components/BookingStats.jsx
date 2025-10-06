import React from 'react';

const BookingStats = ({ statistics, overallStats, isProvider }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  const getStatCards = () => {
    if (isProvider) {
      return [
        {
          title: 'Total Bookings',
          value: statistics?.total || 0,
          icon: '📋',
          color: 'bg-blue-500'
        },
        {
          title: 'Pending Requests',
          value: statistics?.pending || 0,
          icon: '⏳',
          color: 'bg-yellow-500'
        },
        {
          title: 'Confirmed Bookings',
          value: statistics?.confirmed || 0,
          icon: '✅',
          color: 'bg-green-500'
        },
        {
          title: 'Total Revenue',
          value: formatCurrency(statistics?.total_revenue || 0),
          icon: '💰',
          color: 'bg-purple-500'
        }
      ];
    } else {
      return [
        {
          title: 'Total Bookings',
          value: overallStats?.total_bookings || 0,
          icon: '📋',
          color: 'bg-blue-500'
        },
        {
          title: 'Pending Bookings',
          value: overallStats?.pending_bookings || 0,
          icon: '⏳',
          color: 'bg-yellow-500'
        },
        {
          title: 'Confirmed Bookings',
          value: overallStats?.confirmed_bookings || 0,
          icon: '✅',
          color: 'bg-green-500'
        },
        {
          title: 'Total Spent',
          value: formatCurrency(overallStats?.total_spent || 0),
          icon: '💳',
          color: 'bg-purple-500'
        }
      ];
    }
  };

  const getBookingTypeStats = () => {
    if (isProvider || !statistics) return null;

    const bookingTypes = [
      { key: 'tour_guide', label: 'Tour Guide', icon: '🗺️' },
      { key: 'food_menu', label: 'Food Menu', icon: '🍽️' },
      { key: 'food_package', label: 'Food Package', icon: '🍱' },
      { key: 'event_ticket', label: 'Event Ticket', icon: '🎫' }
    ];

    return bookingTypes.filter(type => statistics[type.key]?.total > 0);
  };

  const statCards = getStatCards();
  const bookingTypeStats = getBookingTypeStats();

  return (
    <div className="mb-8">
      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className={`${stat.color} rounded-lg p-3 mr-4`}>
                <span className="text-white text-xl">{stat.icon}</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Type Breakdown (Tourist Only) */}
      {bookingTypeStats && bookingTypeStats.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Bookings by Type
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {bookingTypeStats.map((type) => {
              const typeStats = statistics[type.key];
              return (
                <div key={type.key} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <span className="text-xl mr-2">{type.icon}</span>
                    <h4 className="font-medium text-gray-900">{type.label}</h4>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total:</span>
                      <span className="font-medium">{typeStats.total}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Pending:</span>
                      <span className="text-yellow-600">{typeStats.pending || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Confirmed:</span>
                      <span className="text-green-600">{typeStats.confirmed || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Completed:</span>
                      <span className="text-blue-600">{typeStats.completed || 0}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-gray-200">
                      <span className="text-gray-600">Spent:</span>
                      <span className="font-medium text-purple-600">
                        {formatCurrency(typeStats.total_spent)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Provider Status Breakdown */}
      {isProvider && statistics && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Booking Status Overview
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { key: 'pending', label: 'Pending', color: 'text-yellow-600', bg: 'bg-yellow-50' },
              { key: 'accepted', label: 'Accepted', color: 'text-blue-600', bg: 'bg-blue-50' },
              { key: 'confirmed', label: 'Confirmed', color: 'text-green-600', bg: 'bg-green-50' },
              { key: 'rejected', label: 'Rejected', color: 'text-red-600', bg: 'bg-red-50' },
              { key: 'completed', label: 'Completed', color: 'text-purple-600', bg: 'bg-purple-50' },
              { key: 'cancelled', label: 'Cancelled', color: 'text-gray-600', bg: 'bg-gray-50' }
            ].map((status) => (
              <div key={status.key} className={`${status.bg} rounded-lg p-3 text-center`}>
                <p className={`text-2xl font-bold ${status.color}`}>
                  {statistics[status.key] || 0}
                </p>
                <p className="text-sm text-gray-600">{status.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingStats;