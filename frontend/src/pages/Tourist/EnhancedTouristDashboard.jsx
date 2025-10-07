import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getDashboardImage, getCategoryIcon } from '../../utils/imageUtils';
import { toast } from 'react-hot-toast';
import {
    foodBookingAPI,
    eventBookingAPI,
    hotelBookingAPI,
    tourGuideBookingAPI
} from '../../services/api';
import {
    MagnifyingGlassIcon,
    EyeIcon,
    XCircleIcon,
    StarIcon,
    CalendarIcon,
    PlusIcon,
    ChartBarIcon,
    ClockIcon,
    CheckCircleIcon,
    CurrencyDollarIcon,
    SparklesIcon,
    BuildingStorefrontIcon,
    UserGroupIcon,
    CalendarDaysIcon,
    BuildingOfficeIcon,
    MapPinIcon,
    TagIcon,
    ArrowRightIcon
} from '@heroicons/react/24/outline';
import BookingCalendar from '../../components/Calendar/BookingCalendar';

const EnhancedTouristDashboard = () => {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    if (!user || user.role !== 'tourist') {
        navigate('/login');
    }

    const [allBookings, setAllBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState('list');

    const [stats, setStats] = useState({
        totalBookings: 0,
        activeBookings: 0,
        completedBookings: 0,
        totalSpent: 0,
        categoryStats: {
            food: 0,
            event: 0,
            hotel: 0,
            tour: 0
        }
    });

    const categories = [
        {
            key: 'food',
            name: 'Food Orders',
            icon: BuildingStorefrontIcon,
            color: 'from-orange-500 to-red-500',
            bgColor: 'bg-orange-50',
            textColor: 'text-orange-700',
            borderColor: 'border-orange-200'
        },
        {
            key: 'event',
            name: 'Event Bookings',
            icon: CalendarDaysIcon,
            color: 'from-purple-500 to-pink-500',
            bgColor: 'bg-purple-50',
            textColor: 'text-purple-700',
            borderColor: 'border-purple-200'
        },
        {
            key: 'hotel',
            name: 'Hotel Bookings',
            icon: BuildingOfficeIcon,
            color: 'from-blue-500 to-cyan-500',
            bgColor: 'bg-blue-50',
            textColor: 'text-blue-700',
            borderColor: 'border-blue-200'
        },
        {
            key: 'tour',
            name: 'Tour Bookings',
            icon: UserGroupIcon,
            color: 'from-green-500 to-teal-500',
            bgColor: 'bg-green-50',
            textColor: 'text-green-700',
            borderColor: 'border-green-200'
        }
    ];

    useEffect(() => {
        fetchAllBookings();
    }, []);

    const fetchAllBookings = async () => {
        try {
            setLoading(true);

            const [foodRes, eventRes, hotelRes, tourRes] = await Promise.all([
                foodBookingAPI.getTouristBookings().catch(() => ({ success: false, data: { bookings: [] } })),
                eventBookingAPI.getTouristBookings().catch(() => ({ success: false, data: { bookings: [] } })),
                hotelBookingAPI.getTouristBookings().catch(() => ({ success: false, data: { bookings: [] } })),
                tourGuideBookingAPI.getTouristBookings().catch(() => ({ success: false, data: { bookings: [] } }))
            ]);

            const combined = [
                ...(foodRes.success ? foodRes.data.bookings.map(b => ({ ...b, bookingType: 'food', icon: '🍔', label: 'Food Order' })) : []),
                ...(eventRes.success ? eventRes.data.bookings.map(b => ({ ...b, bookingType: 'event', icon: '🎉', label: 'Event Booking' })) : []),
                ...(hotelRes.success ? hotelRes.data.bookings.map(b => ({ ...b, bookingType: 'hotel', icon: '🏨', label: 'Hotel Booking' })) : []),
                ...(tourRes.success ? tourRes.data.bookings.map(b => ({ ...b, bookingType: 'tour', icon: '🗺️', label: 'Tour Booking' })) : [])
            ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            setAllBookings(combined);
            calculateStats(combined);
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (bookingsList) => {
        const categoryStats = {
            food: bookingsList.filter(b => b.bookingType === 'food').length,
            event: bookingsList.filter(b => b.bookingType === 'event').length,
            hotel: bookingsList.filter(b => b.bookingType === 'hotel').length,
            tour: bookingsList.filter(b => b.bookingType === 'tour').length
        };

        setStats({
            totalBookings: bookingsList.length,
            activeBookings: bookingsList.filter(b => ['pending', 'confirmed', 'in_progress', 'checked_in'].includes(b.status)).length,
            completedBookings: bookingsList.filter(b => ['completed', 'delivered', 'checked_out'].includes(b.status)).length,
            totalSpent: bookingsList.reduce((sum, b) => sum + (b.total_amount || 0), 0),
            categoryStats
        });
    };

    const handleCancelBooking = async (booking) => {
        const reason = prompt('Please enter cancellation reason:');
        if (!reason) return;

        try {
            let response;
            const data = { cancellation_reason: reason };

            switch (booking.bookingType) {
                case 'food':
                    response = await foodBookingAPI.cancelBooking(booking._id, data);
                    break;
                case 'event':
                    response = await eventBookingAPI.cancelBooking(booking._id, data);
                    break;
                case 'hotel':
                    response = await hotelBookingAPI.cancelBooking(booking._id, data);
                    break;
                case 'tour':
                    response = await tourGuideBookingAPI.cancelBooking(booking._id, data);
                    break;
            }

            if (response.success) {
                const refund = response.data.refund_amount || 0;
                toast.success(`Booking cancelled successfully! Refund amount: $${refund.toFixed(2)}`);
                fetchAllBookings();
            }
        } catch (error) {
            console.error('Cancel error:', error);
            toast.error(error.response?.data?.message || 'Failed to cancel booking');
        }
    };

    const handleAddReview = async (booking) => {
        navigate('/tourist/review', { state: { booking } });
    };

    const viewDetails = async (booking) => {
        try {
            let response;

            switch (booking.bookingType) {
                case 'food':
                    response = await foodBookingAPI.getBookingDetails(booking._id);
                    break;
                case 'event':
                    response = await eventBookingAPI.getBookingDetails(booking._id);
                    break;
                case 'hotel':
                    response = await hotelBookingAPI.getBookingDetails(booking._id);
                    break;
                case 'tour':
                    response = await tourGuideBookingAPI.getBookingDetails(booking._id);
                    break;
            }

            if (response.success) {
                navigate(`/tourist/booking/${booking._id}`, { state: { booking: { ...response.data.booking, bookingType: booking.bookingType, icon: booking.icon, label: booking.label } } });
            }
        } catch (error) {
            console.error('Error fetching details:', error);
            toast.error('Failed to load booking details');
        }
    };

    const getStatusBadgeClass = (status) => {
        const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
        if (['pending'].includes(status)) return `${baseClass} bg-yellow-100 text-yellow-800`;
        if (['confirmed', 'preparing', 'ready'].includes(status)) return `${baseClass} bg-blue-100 text-blue-800`;
        if (['in_progress', 'checked_in', 'out_for_delivery'].includes(status)) return `${baseClass} bg-purple-100 text-purple-800`;
        if (['completed', 'delivered', 'checked_out'].includes(status)) return `${baseClass} bg-green-100 text-green-800`;
        if (['cancelled', 'rejected'].includes(status)) return `${baseClass} bg-red-100 text-red-800`;
        return `${baseClass} bg-gray-100 text-gray-800`;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const filteredBookings = allBookings.filter(booking => {
        if (activeTab !== 'all' && booking.bookingType !== activeTab) return false;
        if (selectedStatus !== 'all' && booking.status !== selectedStatus) return false;
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const searchableFields = [
                booking.booking_number,
                booking.order_number,
                booking.destination,
                booking.contact_name,
                booking.service_type
            ].filter(Boolean).join(' ').toLowerCase();

            if (!searchableFields.includes(query)) return false;
        }
        return true;
    });

    const canCancel = (booking) => {
        return ['pending', 'confirmed'].includes(booking.status);
    };

    const canReview = (booking) => {
        return ['completed', 'delivered', 'checked_out'].includes(booking.status) && !booking.rating;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50">
            {/* Hero Header */}
            <div className="relative mb-8 overflow-hidden rounded-2xl">
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: `url(${getDashboardImage('tourist')})`
                    }}
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70"></div>
                </div>

                <div className="relative p-8 md:p-12 text-white">
                    <div className="flex flex-col md:flex-row md:items-center justify-between">
                        <div className="mb-6 md:mb-0">
                            <div className="inline-flex items-center px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium mb-4">
                                <SparklesIcon className="w-4 h-4 mr-2" />
                                Welcome back, {user?.name || 'Traveler'}!
                            </div>
                            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">My Bookings</h1>
                            <p className="text-xl opacity-90">View and manage all your travel experiences</p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            {/* View Mode Toggle */}
                            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-1 flex border border-white/20">
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${viewMode === 'list'
                                        ? 'bg-white text-gray-900 shadow-md'
                                        : 'text-white hover:bg-white/20'
                                        }`}
                                >
                                    <ChartBarIcon className="w-5 h-5" />
                                    List
                                </button>
                                <button
                                    onClick={() => setViewMode('calendar')}
                                    className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${viewMode === 'calendar'
                                        ? 'bg-white text-gray-900 shadow-md'
                                        : 'text-white hover:bg-white/20'
                                        }`}
                                >
                                    <CalendarIcon className="w-5 h-5" />
                                    Calendar
                                </button>
                            </div>

                            <button
                                onClick={() => window.location.href = '/tourist/book-service'}
                                className="btn-primary px-6 py-3 font-semibold flex items-center gap-2 shadow-lg"
                            >
                                <PlusIcon className="w-5 h-5" />
                                Book New Service
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-2xl shadow-lg p-6 group hover:shadow-xl transition-all duration-300">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-2 font-medium">Total Bookings</p>
                            <p className="text-3xl font-bold text-gray-900 mb-1">{stats.totalBookings}</p>
                            <p className="text-xs text-green-600 font-medium">+12% this month</p>
                        </div>
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                            <ChartBarIcon className="w-7 h-7 text-white" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6 group hover:shadow-xl transition-all duration-300">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-2 font-medium">Active Bookings</p>
                            <p className="text-3xl font-bold text-purple-600 mb-1">{stats.activeBookings}</p>
                            <p className="text-xs text-purple-600 font-medium">In progress</p>
                        </div>
                        <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                            <ClockIcon className="w-7 h-7 text-white" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6 group hover:shadow-xl transition-all duration-300">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-2 font-medium">Completed</p>
                            <p className="text-3xl font-bold text-green-600 mb-1">{stats.completedBookings}</p>
                            <p className="text-xs text-green-600 font-medium">Successfully finished</p>
                        </div>
                        <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                            <CheckCircleIcon className="w-7 h-7 text-white" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6 group hover:shadow-xl transition-all duration-300">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-2 font-medium">Total Spent</p>
                            <p className="text-2xl font-bold text-orange-600 mb-1">${stats.totalSpent.toFixed(2)}</p>
                            <p className="text-xs text-orange-600 font-medium">This year</p>
                        </div>
                        <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                            <CurrencyDollarIcon className="w-7 h-7 text-white" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Category Stats */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Bookings by Category</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {categories.map((category) => {
                        const Icon = category.icon;
                        const count = stats.categoryStats[category.key];
                        return (
                            <div
                                key={category.key}
                                className={`${category.bgColor} ${category.borderColor} border-2 rounded-xl p-4 hover:shadow-md transition-all duration-300 cursor-pointer`}
                                onClick={() => setActiveTab(category.key)}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <div className={`w-10 h-10 bg-gradient-to-br ${category.color} rounded-lg flex items-center justify-center`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                    <span className={`text-2xl font-bold ${category.textColor}`}>{count}</span>
                                </div>
                                <p className={`text-sm font-medium ${category.textColor}`}>{category.name}</p>
                                <div className="flex items-center mt-2">
                                    <span className="text-xs text-gray-500">View details</span>
                                    <ArrowRightIcon className="w-4 h-4 ml-1 text-gray-400" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Quick Actions</h3>
                    <div className="text-sm text-gray-500">Start your next adventure</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {categories.map((category) => {
                        const Icon = category.icon;
                        return (
                            <button
                                key={category.key}
                                onClick={() => window.location.href = `/browse/${category.key === 'food' ? 'food' : category.key === 'event' ? 'events' : category.key === 'hotel' ? 'hotels' : 'tours'}`}
                                className={`group relative overflow-hidden rounded-xl p-6 bg-gradient-to-br ${category.color} text-white hover:shadow-2xl transition-all duration-300 transform hover:scale-105`}
                            >
                                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <div className="relative flex items-center gap-4">
                                    <div className="text-3xl">{getCategoryIcon(category.key === 'food' ? 'food_provider' : category.key === 'event' ? 'event_manager' : category.key === 'hotel' ? 'hotel_manager' : 'tour_guide')}</div>
                                    <div className="text-left">
                                        <div className="font-semibold text-lg mb-1">{category.name}</div>
                                        <div className="text-sm opacity-90">Browse & book services</div>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Booking Tabs */}
            <div className="bg-white rounded-2xl shadow-lg mb-6 overflow-hidden">
                <div className="border-b border-gray-200">
                    <nav className="flex flex-wrap -mb-px">
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'all'
                                ? 'border-orange-500 text-orange-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            All Bookings ({allBookings.length})
                        </button>
                        {categories.map((category) => (
                            <button
                                key={category.key}
                                onClick={() => setActiveTab(category.key)}
                                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === category.key
                                    ? 'border-orange-500 text-orange-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                <span className="text-lg">{getCategoryIcon(category.key === 'food' ? 'food_provider' : category.key === 'event' ? 'event_manager' : category.key === 'hotel' ? 'hotel_manager' : 'tour_guide')}</span>
                                {category.name} ({allBookings.filter(b => b.bookingType === category.key).length})
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Search and Status Filter */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Search Bookings</label>
                        <div className="relative">
                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by booking ID, destination, name..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        >
                            <option value="all">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Calendar View */}
            {viewMode === 'calendar' && (
                <BookingCalendar
                    bookings={filteredBookings}
                    onDateClick={(date, bookings) => {
                        console.log('Selected date:', date, 'Bookings:', bookings);
                    }}
                    userRole="tourist"
                />
            )}

            {/* Bookings List */}
            {viewMode === 'list' && (
                <div className="space-y-4">
                    {loading ? (
                        <div className="flex items-center justify-center p-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                        </div>
                    ) : filteredBookings.length === 0 ? (
                        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                            <div className="text-6xl mb-4">📋</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
                            <p className="text-gray-500 mb-6">Start exploring and book your first service!</p>
                            <button
                                onClick={() => navigate('/providers')}
                                className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors font-semibold"
                            >
                                Browse Services
                            </button>
                        </div>
                    ) : (
                        filteredBookings.map((booking) => (
                            <div key={booking._id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-300">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="text-4xl">{booking.icon}</div>
                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold text-gray-900">{booking.label}</h3>
                                                <p className="text-sm text-gray-600">
                                                    ID: {booking.booking_number || booking.order_number || booking._id.slice(-8)}
                                                </p>
                                            </div>
                                            <span className={getStatusBadgeClass(booking.status)}>
                                                {booking.status}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                                            <div>
                                                <p className="text-gray-500">Date</p>
                                                <p className="font-medium text-gray-900">
                                                    {formatDate(booking.booking_date || booking.start_date || booking.check_in_date || booking.createdAt)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Amount</p>
                                                <p className="font-semibold text-orange-600 text-lg">
                                                    ${booking.total_amount?.toFixed(2) || '0.00'}
                                                </p>
                                            </div>
                                            {booking.bookingType === 'food' && booking.service_type && (
                                                <div>
                                                    <p className="text-gray-500">Service Type</p>
                                                    <p className="font-medium text-gray-900 capitalize">{booking.service_type}</p>
                                                </div>
                                            )}
                                            {booking.bookingType === 'event' && booking.number_of_tickets && (
                                                <div>
                                                    <p className="text-gray-500">Tickets</p>
                                                    <p className="font-medium text-gray-900">{booking.number_of_tickets}</p>
                                                </div>
                                            )}
                                            {booking.bookingType === 'hotel' && booking.number_of_nights && (
                                                <div>
                                                    <p className="text-gray-500">Nights</p>
                                                    <p className="font-medium text-gray-900">{booking.number_of_nights}</p>
                                                </div>
                                            )}
                                            {booking.bookingType === 'tour' && booking.destination && (
                                                <div>
                                                    <p className="text-gray-500">Destination</p>
                                                    <p className="font-medium text-gray-900">{booking.destination}</p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => viewDetails(booking)}
                                                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2 transition-colors"
                                            >
                                                <EyeIcon className="w-4 h-4" />
                                                View Details
                                            </button>

                                            {canCancel(booking) && (
                                                <button
                                                    onClick={() => handleCancelBooking(booking)}
                                                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center gap-2 transition-colors"
                                                >
                                                    <XCircleIcon className="w-4 h-4" />
                                                    Cancel
                                                </button>
                                            )}

                                            {canReview(booking) && (
                                                <button
                                                    onClick={() => handleAddReview(booking)}
                                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2 transition-colors"
                                                >
                                                    <StarIcon className="w-4 h-4" />
                                                    Add Review
                                                </button>
                                            )}

                                            {booking.rating && (
                                                <div className="flex items-center gap-1 px-3 py-2 bg-yellow-50 rounded-lg">
                                                    <StarIcon className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                                    <span className="font-semibold text-yellow-700">{booking.rating}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default EnhancedTouristDashboard;
