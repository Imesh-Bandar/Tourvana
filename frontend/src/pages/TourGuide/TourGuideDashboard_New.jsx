import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import useUniversalBookingDashboard from '../../hooks/useUniversalBookingDashboard.js';
import UniversalBookingCard from '../../components/Booking/UniversalBookingCard.jsx';
import BookingCalendar from '../../components/Calendar/BookingCalendar';
import {
    CalendarIcon,
    PlusIcon,
    ChartBarIcon,
    ClockIcon,
    CheckCircleIcon,
    CurrencyDollarIcon,
    ListBulletIcon,
    FunnelIcon,
    MagnifyingGlassIcon,
    MapIcon,
    UserGroupIcon
} from '@heroicons/react/24/outline';

const TourGuideDashboard = () => {
    const { user } = useContext(AuthContext);
    const [viewMode, setViewMode] = useState('list');
    const [showFilters, setShowFilters] = useState(false);
    const [activeTab, setActiveTab] = useState('bookings'); // 'bookings', 'packages', 'gallery'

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
            status: 'all'
        }
    });

    const handleBookingAction = async (actionType, booking, result) => {
        if (actionType === 'approve') {
            // Show approval modal or use quick action
            const message = prompt('Enter approval message (optional):') || 'Your booking has been approved!';
            const finalPrice = prompt('Enter final price:') || booking.estimated_price;
            await quickActions.approveBooking(booking, message, finalPrice);
        } else if (actionType === 'reject') {
            const message = prompt('Enter rejection reason:') || 'Your booking has been rejected.';
            await quickActions.rejectBooking(booking, message);
        } else if (actionType === 'complete') {
            const message = prompt('Enter completion message (optional):') || 'Tour completed successfully!';
            await quickActions.completeBooking(booking, message);
        }
    };

    const statsCards = [
        {
            title: 'Total Bookings',
            value: stats.total || 0,
            icon: ChartBarIcon,
            color: 'blue'
        },
        {
            title: 'Pending Approvals',
            value: stats.pendingApprovals || 0,
            icon: ClockIcon,
            color: 'yellow'
        },
        {
            title: 'Active Tours',
            value: stats.activeServices || 0,
            icon: MapIcon,
            color: 'green'
        },
        {
            title: 'Total Earnings',
            value: `$${stats.totalEarnings || 0}`,
            icon: CurrencyDollarIcon,
            color: 'purple'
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

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="py-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Tour Guide Dashboard</h1>
                                <p className="mt-1 text-sm text-gray-500">
                                    Welcome back, {user?.name}! Manage your tours and bookings.
                                </p>
                            </div>
                            <div className="flex items-center space-x-4">
                                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
                                    <PlusIcon className="h-4 w-4 mr-2" />
                                    New Package
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Tabs */}
                <div className="border-b border-gray-200 mb-8">
                    <nav className="-mb-px flex space-x-8">
                        {[
                            { id: 'bookings', name: 'Bookings', icon: CalendarIcon },
                            { id: 'packages', name: 'Tour Packages', icon: MapIcon },
                            { id: 'gallery', name: 'Gallery', icon: UserGroupIcon }
                        ].map((tab) => {
                            const IconComponent = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`${activeTab === tab.id
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center`}
                                >
                                    <IconComponent className="h-5 w-5 mr-2" />
                                    {tab.name}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {activeTab === 'bookings' && (
                    <>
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
                                    <h2 className="text-lg font-medium text-gray-900">Tour Bookings</h2>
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
                                        <MapIcon className="mx-auto h-12 w-12 text-gray-400" />
                                        <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings found</h3>
                                        <p className="mt-1 text-sm text-gray-500">
                                            No tour bookings yet. Your packages will appear here when customers book them.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid gap-6">
                                        {bookings.map((booking) => (
                                            <UniversalBookingCard
                                                key={booking._id}
                                                booking={booking}
                                                userRole={userRole}
                                                onAction={handleBookingAction}
                                                compact={false}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}

                {activeTab === 'packages' && (
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Tour Packages Management</h3>
                        <p className="text-gray-500">Tour packages management will be implemented here.</p>
                    </div>
                )}

                {activeTab === 'gallery' && (
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Gallery Management</h3>
                        <p className="text-gray-500">Gallery management will be implemented here.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TourGuideDashboard;