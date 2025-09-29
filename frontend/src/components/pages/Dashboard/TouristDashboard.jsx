import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import touristService from '../../../services/touristService';
import { 
  MagnifyingGlassIcon,
  CalendarDaysIcon,
  BuildingOffice2Icon,
  CakeIcon,
  UserGroupIcon,
  MapPinIcon,
  ClockIcon,
  CurrencyDollarIcon,
  TicketIcon
} from '@heroicons/react/24/outline';

function TouristDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load user's recent bookings
      const bookingsResponse = await touristService.getUserBookings({ 
        limit: 5,
        page: 1 
      });
      setBookings(bookingsResponse.data || []);

      // Load recommendations (providers)
      const providersResponse = await touristService.searchProviders({
        limit: 4,
        page: 1
      });
      setRecommendations(providersResponse.data || []);
      
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getBookingIcon = (type) => {
    switch (type) {
      case 'hotel': return <BuildingOffice2Icon className="w-6 h-6 text-blue-600" />;
      case 'tour': return <UserGroupIcon className="w-6 h-6 text-green-600" />;
      case 'food': return <CakeIcon className="w-6 h-6 text-orange-600" />;
      case 'event': return <CalendarDaysIcon className="w-6 h-6 text-purple-600" />;
      default: return <TicketIcon className="w-6 h-6 text-gray-600" />;
    }
  };

  const getBookingStatusBadge = (status) => {
    const statusStyles = {
      confirmed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  const getProviderIcon = (role) => {
    switch (role) {
      case 'hotel_manager': return '🏨';
      case 'tour_guide': return '🗺️';
      case 'food_provider': return '🍽️';
      case 'event_manager': return '🎉';
      default: return '📍';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-8">
            <div className="flex items-center space-x-6">
              <div className="relative">
                {user?.profile_picture ? (
                  <img 
                    src={user.profile_picture} 
                    alt={user.name}
                    className="w-20 h-20 rounded-2xl object-cover border-4 border-white/30"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border-4 border-white/30">
                    <span className="text-white text-3xl font-bold">
                      {user?.name?.charAt(0)?.toUpperCase() || '🏖️'}
                    </span>
                  </div>
                )}
              </div>
              <div className="text-white">
                <h1 className="text-3xl font-bold">
                  Welcome back, {user?.name}! 🏖️
                </h1>
                <p className="text-blue-100 mt-1">Ready for your next adventure?</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <button 
            onClick={() => navigate('/search/hotels')}
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all group border border-gray-100"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
              <BuildingOffice2Icon className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Hotels</h3>
            <p className="text-gray-600 text-sm">Find perfect stays</p>
          </button>
          
          <button 
            onClick={() => navigate('/search/tours')}
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all group border border-gray-100"
          >
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-200 transition-colors">
              <UserGroupIcon className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Tour Guides</h3>
            <p className="text-gray-600 text-sm">Expert local guides</p>
          </button>
          
          <button 
            onClick={() => navigate('/search/food')}
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all group border border-gray-100"
          >
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-orange-200 transition-colors">
              <CakeIcon className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Food & Dining</h3>
            <p className="text-gray-600 text-sm">Local cuisine</p>
          </button>
          
          <button 
            onClick={() => navigate('/search/events')}
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all group border border-gray-100"
          >
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-purple-200 transition-colors">
              <CalendarDaysIcon className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Events</h3>
            <p className="text-gray-600 text-sm">Upcoming activities</p>
          </button>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Bookings - 2 columns */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Recent Bookings</h3>
              <Link 
                to="/bookings" 
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View all →
              </Link>
            </div>
            
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : bookings.length > 0 ? (
              <div className="space-y-3">
                {bookings.map((booking) => (
                  <div key={booking.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex-shrink-0">
                      {getBookingIcon(booking.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-gray-900">
                            {booking.type === 'hotel' && booking.details?.room?.type}
                            {booking.type === 'tour' && `Tour with ${booking.details?.guide?.name}`}
                            {booking.type === 'food' && `Food order from ${booking.details?.provider?.name}`}
                            {booking.type === 'event' && booking.details?.event?.title}
                          </p>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className="text-sm text-gray-600 flex items-center">
                              <CalendarDaysIcon className="w-4 h-4 mr-1" />
                              {new Date(booking.booking_date).toLocaleDateString()}
                            </span>
                            <span className="text-sm text-gray-600 flex items-center">
                              <CurrencyDollarIcon className="w-4 h-4 mr-1" />
                              ${booking.total_price}
                            </span>
                          </div>
                        </div>
                        {getBookingStatusBadge(booking.status)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <TicketIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 mb-4">No bookings yet</p>
                <button 
                  onClick={() => navigate('/search')}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Start exploring →
                </button>
              </div>
            )}
          </div>

          {/* Recommendations - 1 column */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Discover</h3>
              <button 
                onClick={() => navigate('/search')}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                More →
              </button>
            </div>
            
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : recommendations.length > 0 ? (
              <div className="space-y-3">
                {recommendations.slice(0, 4).map((provider) => (
                  <div 
                    key={provider.id} 
                    className="p-3 bg-gradient-to-r from-gray-50 to-white rounded-lg hover:shadow-md transition-all cursor-pointer border border-gray-100"
                    onClick={() => navigate(`/provider/${provider.id}`)}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="text-2xl">
                        {getProviderIcon(provider.primary_role)}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">
                          {provider.name}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          {provider.primary_role?.replace('_', ' ')}
                        </p>
                        {provider.role_data?.hourly_rate && (
                          <p className="text-xs text-blue-600 mt-1">
                            ${provider.role_data.hourly_rate}/hr
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MapPinIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">No recommendations yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Search</h3>
          <div className="flex space-x-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search for hotels, tours, restaurants, or events..."
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    navigate(`/search?q=${e.target.value}`);
                  }
                }}
              />
            </div>
            <button 
              onClick={() => navigate('/search')}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition-all font-medium"
            >
              Search
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TouristDashboard;