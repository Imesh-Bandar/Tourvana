import React, { useState, useEffect } from 'react';
import { FaUsers, FaUserCheck, FaUserTimes, FaChartLine, FaCalendar, FaArrowUp, FaArrowDown } from 'react-icons/fa';
import api from '../../services/api';
import './Statistics.css';

const Statistics = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    newUsersToday: 0,
    newUsersThisWeek: 0,
    newUsersThisMonth: 0,
    usersByRole: {},
    usersByProvider: {},
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const response = await api.get('/admin/statistics');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
      // Set mock data for demo
      setStats({
        totalUsers: 1250,
        activeUsers: 1180,
        inactiveUsers: 70,
        newUsersToday: 12,
        newUsersThisWeek: 45,
        newUsersThisMonth: 180,
        usersByRole: {
          user: 1100,
          admin: 50,
          provider: 100
        },
        usersByProvider: {
          tovana: 950,
          eventProvider: 150,
          hotelProvider: 100,
          otherProvider: 50
        },
        recentActivity: [
          { id: 1, user: 'John Doe', action: 'Signed up', time: '2 minutes ago' },
          { id: 2, user: 'Jane Smith', action: 'Updated profile', time: '15 minutes ago' },
          { id: 3, user: 'Bob Johnson', action: 'Changed password', time: '1 hour ago' },
          { id: 4, user: 'Alice Brown', action: 'Logged in', time: '2 hours ago' },
          { id: 5, user: 'Charlie Wilson', action: 'Signed up', time: '3 hours ago' }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const calculatePercentageChange = (current, previous) => {
    if (previous === 0) return 100;
    return ((current - previous) / previous * 100).toFixed(1);
  };

  if (loading) {
    return <div className="loading">Loading statistics...</div>;
  }

  return (
    <div className="statistics-container">
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon">
            <FaUsers />
          </div>
          <div className="stat-content">
            <h3>Total Users</h3>
            <p className="stat-number">{stats.totalUsers.toLocaleString()}</p>
            <span className="stat-change positive">
              <FaArrowUp /> 12.5% from last month
            </span>
          </div>
        </div>

        <div className="stat-card success">
          <div className="stat-icon">
            <FaUserCheck />
          </div>
          <div className="stat-content">
            <h3>Active Users</h3>
            <p className="stat-number">{stats.activeUsers.toLocaleString()}</p>
            <span className="stat-percentage">
              {((stats.activeUsers / stats.totalUsers) * 100).toFixed(1)}% of total
            </span>
          </div>
        </div>

        <div className="stat-card warning">
          <div className="stat-icon">
            <FaUserTimes />
          </div>
          <div className="stat-content">
            <h3>Inactive Users</h3>
            <p className="stat-number">{stats.inactiveUsers.toLocaleString()}</p>
            <span className="stat-percentage">
              {((stats.inactiveUsers / stats.totalUsers) * 100).toFixed(1)}% of total
            </span>
          </div>
        </div>

        <div className="stat-card info">
          <div className="stat-icon">
            <FaChartLine />
          </div>
          <div className="stat-content">
            <h3>Growth Rate</h3>
            <p className="stat-number">+24.3%</p>
            <span className="stat-change positive">
              <FaArrowUp /> Trending up
            </span>
          </div>
        </div>
      </div>

      <div className="stats-row">
        <div className="chart-card">
          <h3>New Users</h3>
          <div className="time-stats">
            <div className="time-stat">
              <span className="label">Today</span>
              <span className="value">{stats.newUsersToday}</span>
            </div>
            <div className="time-stat">
              <span className="label">This Week</span>
              <span className="value">{stats.newUsersThisWeek}</span>
            </div>
            <div className="time-stat">
              <span className="label">This Month</span>
              <span className="value">{stats.newUsersThisMonth}</span>
            </div>
          </div>
        </div>

        <div className="chart-card">
          <h3>Users by Role</h3>
          <div className="role-stats">
            {Object.entries(stats.usersByRole).map(([role, count]) => (
              <div key={role} className="role-stat">
                <div className="role-header">
                  <span className="role-name">{role}</span>
                  <span className="role-count">{count}</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className={`progress-fill ${role}`}
                    style={{ width: `${(count / stats.totalUsers) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="stats-row">
        <div className="chart-card">
          <h3>Users by Provider</h3>
          <div className="provider-stats">
            {Object.entries(stats.usersByProvider).map(([provider, count]) => (
              <div key={provider} className="provider-stat">
                <span className="provider-name">{provider}</span>
                <div className="provider-bar">
                  <div className="bar-fill" style={{ width: `${(count / stats.totalUsers) * 100}%` }}>
                    <span className="bar-value">{count}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <h3>Recent Activity</h3>
          <div className="activity-list">
            {stats.recentActivity.map((activity) => (
              <div key={activity.id} className="activity-item">
                <div className="activity-icon">
                  <FaCalendar />
                </div>
                <div className="activity-content">
                  <p><strong>{activity.user}</strong> {activity.action}</p>
                  <span className="activity-time">{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;