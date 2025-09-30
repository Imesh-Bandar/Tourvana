import React, { useState } from 'react';
import { adminAPI } from '../../services/api';
import {
  DocumentArrowDownIcon,
  ChartBarIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  BuildingOfficeIcon,
  ExclamationCircleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const ReportDashboard = () => {
  const [loading, setLoading] = useState({
    users: false,
    bookings: false,
    providers: false
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  const [filters, setFilters] = useState({
    users: {
      startDate: '',
      endDate: '',
      role: 'all',
      includeBookings: false
    },
    bookings: {
      startDate: '',
      endDate: '',
      status: 'all',
      providerType: 'all'
    },
    providers: {
      startDate: '',
      endDate: '',
      providerType: 'all'
    }
  });

  const handleFilterChange = (reportType, field, value) => {
    setFilters(prev => ({
      ...prev,
      [reportType]: {
        ...prev[reportType],
        [field]: value
      }
    }));
  };

  const generateReport = async (reportType, format = 'json') => {
    try {
      setLoading(prev => ({ ...prev, [reportType]: true }));
      setError(null);
      setSuccess(null);

      let response;
      const params = filters[reportType];

      switch (reportType) {
        case 'users':
          if (format === 'csv') {
            const blob = await adminAPI.downloadUserReportCSV(params);
            downloadBlob(blob, `user-report-${getCurrentDate()}.csv`);
          } else {
            response = await adminAPI.generateUserReport(params);
            downloadJSON(response.data, `user-report-${getCurrentDate()}.json`);
          }
          break;

        case 'bookings':
          if (format === 'csv') {
            const blob = await adminAPI.downloadBookingReportCSV(params);
            downloadBlob(blob, `booking-report-${getCurrentDate()}.csv`);
          } else {
            response = await adminAPI.generateBookingReport(params);
            downloadJSON(response.data, `booking-report-${getCurrentDate()}.json`);
          }
          break;

        case 'providers':
          if (format === 'csv') {
            const blob = await adminAPI.downloadProviderReportCSV(params);
            downloadBlob(blob, `provider-report-${getCurrentDate()}.csv`);
          } else {
            response = await adminAPI.generateProviderReport(params);
            downloadJSON(response.data, `provider-report-${getCurrentDate()}.json`);
          }
          break;

        default:
          throw new Error('Invalid report type');
      }

      setSuccess(`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} report generated successfully!`);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);

    } catch (err) {
      console.error(`Error generating ${reportType} report:`, err);
      setError(err.message || `Failed to generate ${reportType} report`);
    } finally {
      setLoading(prev => ({ ...prev, [reportType]: false }));
    }
  };

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadJSON = (data, filename) => {
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    downloadBlob(dataBlob, filename);
  };

  const getCurrentDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const ReportCard = ({ title, description, icon: Icon, reportType, color = 'orange' }) => (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500">
      <div className="flex items-center mb-4">
        <div className={`p-3 rounded-full bg-${color}-100 mr-4`}>
          <Icon className={`w-6 h-6 text-${color}-600`} />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Date Range Filters */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={filters[reportType].startDate}
              onChange={(e) => handleFilterChange(reportType, 'startDate', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={filters[reportType].endDate}
              onChange={(e) => handleFilterChange(reportType, 'endDate', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Report-specific filters */}
        {reportType === 'users' && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Role Filter</label>
              <select
                value={filters.users.role}
                onChange={(e) => handleFilterChange('users', 'role', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="all">All Roles</option>
                <option value="tourist">Tourist</option>
                <option value="tour_guide">Tour Guide</option>
                <option value="food_provider">Food Provider</option>
                <option value="event_manager">Event Manager</option>
                <option value="hotel_manager">Hotel Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="includeBookings"
                checked={filters.users.includeBookings}
                onChange={(e) => handleFilterChange('users', 'includeBookings', e.target.checked)}
                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
              />
              <label htmlFor="includeBookings" className="ml-2 text-sm text-gray-700">
                Include booking statistics
              </label>
            </div>
          </div>
        )}

        {reportType === 'bookings' && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Status Filter</label>
              <select
                value={filters.bookings.status}
                onChange={(e) => handleFilterChange('bookings', 'status', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Provider Type</label>
              <select
                value={filters.bookings.providerType}
                onChange={(e) => handleFilterChange('bookings', 'providerType', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="all">All Types</option>
                <option value="tour_guide">Tour Guide</option>
                <option value="food_provider">Food Provider</option>
                <option value="event_manager">Event Manager</option>
                <option value="hotel_manager">Hotel Manager</option>
              </select>
            </div>
          </div>
        )}

        {reportType === 'providers' && (
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Provider Type</label>
            <select
              value={filters.providers.providerType}
              onChange={(e) => handleFilterChange('providers', 'providerType', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="tour_guide">Tour Guide</option>
              <option value="food_provider">Food Provider</option>
              <option value="event_manager">Event Manager</option>
              <option value="hotel_manager">Hotel Manager</option>
            </select>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex space-x-2 pt-2">
          <button
            onClick={() => generateReport(reportType, 'json')}
            disabled={loading[reportType]}
            className="flex-1 bg-orange-500 text-white py-2 px-3 rounded-md text-sm font-medium hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading[reportType] ? 'Generating...' : 'JSON Report'}
          </button>
          <button
            onClick={() => generateReport(reportType, 'csv')}
            disabled={loading[reportType]}
            className="flex-1 bg-green-500 text-white py-2 px-3 rounded-md text-sm font-medium hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading[reportType] ? 'Generating...' : 'CSV Report'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Report Generation</h2>
          <p className="text-gray-600">Generate comprehensive reports for users, bookings, and providers</p>
        </div>
        <div className="flex items-center space-x-2">
          <ChartBarIcon className="w-6 h-6 text-orange-500" />
          <span className="text-sm text-gray-600">Advanced Analytics</span>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <ExclamationCircleIcon className="w-5 h-5 text-red-400 mt-0.5" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex">
            <CheckCircleIcon className="w-5 h-5 text-green-400 mt-0.5" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">Success</h3>
              <div className="mt-2 text-sm text-green-700">{success}</div>
            </div>
          </div>
        </div>
      )}

      {/* Report Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ReportCard
          title="User Reports"
          description="Generate detailed user analytics and demographics"
          icon={UserGroupIcon}
          reportType="users"
          color="blue"
        />

        <ReportCard
          title="Booking Reports"
          description="Analyze booking trends and revenue data"
          icon={CalendarDaysIcon}
          reportType="bookings"
          color="green"
        />

        <ReportCard
          title="Provider Reports"
          description="Track provider performance and statistics"
          icon={BuildingOfficeIcon}
          reportType="providers"
          color="purple"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => generateReport('users', 'csv')}
            disabled={Object.values(loading).some(Boolean)}
            className="flex items-center justify-center px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <DocumentArrowDownIcon className="w-5 h-5 mr-2 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">All Users CSV</span>
          </button>
          
          <button
            onClick={() => generateReport('bookings', 'csv')}
            disabled={Object.values(loading).some(Boolean)}
            className="flex items-center justify-center px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <DocumentArrowDownIcon className="w-5 h-5 mr-2 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">All Bookings CSV</span>
          </button>
          
          <button
            onClick={() => generateReport('providers', 'csv')}
            disabled={Object.values(loading).some(Boolean)}
            className="flex items-center justify-center px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <DocumentArrowDownIcon className="w-5 h-5 mr-2 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">All Providers CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportDashboard;