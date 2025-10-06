import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import useUniversalBookingDashboard from '../../hooks/useUniversalBookingDashboard.js';
import UniversalBookingCard from '../../components/Booking/UniversalBookingCard.jsx';
import BookingCalendar from '../../components/Calendar/BookingCalendar';
import {
    MagnifyingGlassIcon,
    CalendarIcon,
    PlusIcon,
    ChartBarIcon,
    ClockIcon,
    CheckCircleIcon,
    CurrencyDollarIcon,
    SparklesIcon,
    ListBulletIcon,
    FunnelIcon
} from '@heroicons/react/24/outline';

const TouristDashboard = () => {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    if (!user || user.primary_role !== 'tourist') {
        navigate('/login');
        return null;
    }

    const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
    const [showFilters, setShowFilters] = useState(false);

    // Use the universal booking dashboard hook
    const {
        bookings,
        stats,
        loading,
        filters,
        updateFilters,
        resetFilters,
        userRole,
        isEmpty,
        quickActions
    } = useUniversalBookingDashboard({
        pageSize: 10,
        defaultFilters: {
            status: 'all',
            provider_type: 'all'
        }
    });

    const handleBookingAction = async (actionType, booking, result) => {
        if (actionType === 'cancel') {
            // Show confirmation dialog
            const confirmed = window.confirm('Are you sure you want to cancel this booking?');
            if (confirmed) {
                await quickActions.cancelBooking(booking, 'Cancelled by tourist');
            }
        } else if (actionType === 'review') {
            navigate(`/bookings/${booking._id}/review`);
        } else if (actionType === 'view') {
            navigate(`/bookings/${booking._id}/details`);
        }
    };

    const statsCards = [
        {
            title: 'Total Bookings',
            value: stats.total || 0,
            icon: ChartBarIcon,
            color: 'blue',
            change: null
        },
        {
            title: 'Active Bookings',
            value: stats.activeBookings || 0,
            icon: ClockIcon,
            color: 'yellow',
            change: null
        },
        {
            title: 'Completed Trips',
            value: stats.completed || 0,
            icon: CheckCircleIcon,
            color: 'green',
            change: null
        },
        {
            title: 'Total Spent',
            value: `$${stats.totalSpent || 0}`,
            icon: CurrencyDollarIcon,
            color: 'purple',
            change: null
        }
    ];

    const statusOptions = [
        { value: 'all', label: 'All Status' },
        { value: 'pending', label: 'Pending' },
        { value: 'approved', label: 'Approved' },
        { value: 'rejected', label: 'Rejected' },
        { value: 'cancelled', label: 'Cancelled' },
        { value: 'completed', label: 'Completed' }
    ];

    const providerTypeOptions = [
        { value: 'all', label: 'All Services' },
        { value: 'tour_guide', label: 'Tour Guide' },
        { value: 'food_provider', label: 'Food Provider' },
        { value: 'event_manager', label: 'Event Manager' },
        { value: 'hotel_manager', label: 'Hotel Manager' }
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="py-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Tourist Dashboard</h1>
                                <p className="mt-1 text-sm text-gray-500">
                                    Welcome back, {user?.name}! Manage your bookings and explore new adventures.
                                </p>
                            </div>
                            <div className="flex items-center space-x-4">
                                <button
                                    onClick={() => navigate('/browse')}
                                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    <PlusIcon className="h-4 w-4 mr-2" />
                                    New Booking
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {statsCards.map((stat, index) => {
                        const IconComponent = stat.icon;
                        const colorClasses = {
                            blue: 'bg-blue-500',
                            yellow: 'bg-yellow-500',
                            green: 'bg-green-500',
                            purple: 'bg-purple-500'
                        };

                        return (
                            <div key={index} className="bg-white rounded-lg shadow p-6">
                                <div className="flex items-center">
                                    <div className={`p-2 rounded-lg ${colorClasses[stat.color]}`}>
                                        <IconComponent className="h-6 w-6 text-white" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                                        <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Filters and View Toggle */}
                <div className="bg-white rounded-lg shadow mb-6">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                            <h2 className="text-lg font-medium text-gray-900">My Bookings</h2>
                            <div className="mt-3 sm:mt-0 flex items-center space-x-3">
                                {/* Search */}
                                <div className="relative">
                                    <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search bookings..."
                                        value={filters.search || ''}
                                        onChange={(e) => updateFilters({ search: e.target.value })}
                                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                {/* Filters Toggle */}
                                <button
                                    onClick={() => setShowFilters(!showFilters)}
                                    className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                                >
                                    <FunnelIcon className="h-4 w-4 mr-2" />
                                    Filters
                                </button>

                                {/* View Mode Toggle */}
                                <div className="flex rounded-md shadow-sm">
                                    <button
                                        onClick={() => setViewMode('list')}
                                        className={`px-4 py-2 text-sm font-medium rounded-l-md border ${viewMode === 'list'
                                                ? 'bg-blue-600 text-white border-blue-600'
                                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                            }`}
                                    >
                                        <ListBulletIcon className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => setViewMode('calendar')}
                                        className={`px-4 py-2 text-sm font-medium rounded-r-md border-t border-r border-b ${viewMode === 'calendar'
                                                ? 'bg-blue-600 text-white border-blue-600'
                                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                            }`}
                                    >
                                        <CalendarIcon className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Expanded Filters */}
                        {showFilters && (
                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                    <select
                                        value={filters.status || 'all'}
                                        onChange={(e) => updateFilters({ status: e.target.value })}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        {statusOptions.map(option => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Service Type</label>
                                    <select
                                        value={filters.provider_type || 'all'}
                                        onChange={(e) => updateFilters({ provider_type: e.target.value })}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        {providerTypeOptions.map(option => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex items-end">
                                    <button
                                        onClick={resetFilters}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                                    >
                                        Reset Filters
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Content */}
                {loading ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : viewMode === 'calendar' ? (
                    <div className="bg-white rounded-lg shadow">
                        <BookingCalendar
                            bookings={bookings}
                            onDateClick={(date) => console.log('Date clicked:', date)}
                            userRole={userRole}
                            loading={loading}
                        />
                    </div>
                ) : (
                    <div className="space-y-6">
                        {isEmpty ? (
                            <div className="text-center py-12">
                                <SparklesIcon className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings found</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Get started by creating your first booking.
                                </p>
                                <div className="mt-6">
                                    <button
                                        onClick={() => navigate('/browse')}
                                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                                    >
                                        <PlusIcon className="h-4 w-4 mr-2" />
                                        Browse Services
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="grid gap-6">
                                {bookings.map((booking) => (
                                    <UniversalBookingCard
                                        key={booking._id}
                                        booking={booking}
                                        userRole={userRole}
                                        onAction={handleBookingAction}
                                        onViewDetails={(booking) => navigate(`/bookings/${booking._id}/details`)}
                                        compact={false}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TouristDashboard;