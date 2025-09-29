import React from 'react';

const UserStats = ({ stats }) => {
  const statCards = [
    {
      title: 'Total Users',
      value: stats.total || 0,
      icon: '👥',
      bgColor: 'bg-blue-500',
    },
    {
      title: 'Pending Approval',
      value: stats.pending || 0,
      icon: '⏳',
      bgColor: 'bg-yellow-500',
    },
    {
      title: 'Approved Users',
      value: stats.approved || 0,
      icon: '✅',
      bgColor: 'bg-green-500',
    },
    {
      title: 'Active Today',
      value: stats.activeToday || 0,
      icon: '📊',
      bgColor: 'bg-purple-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {statCards.map((stat, index) => (
        <div
          key={index}
          className="bg-white overflow-hidden shadow rounded-lg"
        >
          <div className="p-5">
            <div className="flex items-center">
              <div className={`flex-shrink-0 ${stat.bgColor} rounded-md p-3`}>
                <span className="text-2xl">{stat.icon}</span>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {stat.title}
                  </dt>
                  <dd className="text-3xl font-semibold text-gray-900">
                    {stat.value}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default UserStats;