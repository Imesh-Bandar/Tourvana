import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import EnhancedBookingForm from '../../components/Booking/EnhancedBookingForm';
import EnhancedProviderDashboard from '../../components/Dashboard/EnhancedProviderDashboard';
import { searchAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  UserIcon,
  BuildingOfficeIcon,
  CalendarDaysIcon,
  MapPinIcon,
  StarIcon,
  ArrowRightIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

/**
 * Unified Booking Page Component
 * 
 * Features:
 * - Provider selection for tourists
 * - Enhanced booking form
 * - Provider dashboard for service providers
 * - Responsive design
 * - Search and filter providers
 * - Booking success handling
 */
const UnifiedBookingPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  
  // State management
  const [currentView, setCurrentView] = useState('selection'); // 'selection', 'form', 'dashboard', 'success'
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [createdBooking, setCreatedBooking] = useState(null);

  // Provider categories
  const categories = [
    { value: 'all', label: 'All Services', icon: BuildingOfficeIcon },
    { value: 'tour_guide', label: 'Tour Guides', icon: MapPinIcon },
    { value: 'food_provider', label: 'Food Providers', icon: UserIcon },
    { value: 'event_manager', label: 'Event Managers', icon: CalendarDaysIcon },
    { value: 'hotel_manager', label: 'Hotel Managers', icon: BuildingOfficeIcon }
  ];

  // Initialize view based on user role and URL params
  useEffect(() => {
    if (!user) {
      navigate('/signin');
      return;
    }

    // Check if provider was passed from another page
    const stateProvider = location.state?.provider;
    if (stateProvider) {
      setSelectedProvider(stateProvider);
      setCurrentView('form');
      return;
    }

    // Check URL parameters
    const providerId = searchParams.get('provider');
    if (providerId) {
      fetchProviderById(providerId);
      return;
    }

    // Determine view based on user role
    if (user.primary_role === 'tourist') {
      setCurrentView('selection');
      fetchProviders();
    } else if (['tour_guide', 'food_provider', 'event_manager', 'hotel_manager'].includes(user.primary_role)) {
      setCurrentView('dashboard');
    } else {
      navigate('/');
    }
  }, [user, searchParams, location.state]);

  // Fetch providers for selection
  const fetchProviders = async () => {
    try {
      setLoading(true);
      const params = {
        status: 'active',
        limit: 50
      };
      
      if (selectedCategory !== 'all') {
        params.role = selectedCategory;
      }
      
      const response = await searchAPI.searchProviders(params);
      
      if (response.success) {
        setProviders(response.data || []);
      } else {
        throw new Error(response.message || 'Failed to fetch providers');
      }
    } catch (error) {
      console.error('Error fetching providers:', error);
      toast.error('Failed to load providers');
    } finally {
      setLoading(false);
    }
  };

  // Fetch specific provider by ID
  const fetchProviderById = async (providerId) => {
    try {
      setLoading(true);
      const response = await searchAPI.getProviderDetails(providerId);
      
      if (response.success) {
        setSelectedProvider(response.data);
        setCurrentView('form');
      } else {
        throw new Error(response.message || 'Provider not found');
      }
    } catch (error) {
      console.error('Error fetching provider:', error);
      toast.error('Failed to load provider details');
      setCurrentView('selection');
    } finally {
      setLoading(false);
    }
  };

  // Filter providers based on search term
  const filteredProviders = providers.filter(provider => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      provider.name?.toLowerCase().includes(searchLower) ||
      provider.business_name?.toLowerCase().includes(searchLower) ||
      provider.location?.toLowerCase().includes(searchLower) ||
      provider.description?.toLowerCase().includes(searchLower)
    );
  });

  // Handle provider selection
  const handleProviderSelect = (provider) => {
    setSelectedProvider(provider);
    setCurrentView('form');
  };

  // Handle booking success
  const handleBookingSuccess = (booking) => {
    setCreatedBooking(booking);
    setCurrentView('success');
    toast.success('Booking request submitted successfully!');
  };

  // Handle booking cancellation
  const handleBookingCancel = () => {
    setSelectedProvider(null);
    setCurrentView('selection');
  };

  // Get provider rating display
  const getProviderRating = (provider) => {
    const rating = provider.average_rating || 0;
    const reviewCount = provider.review_count || 0;
    
    return (
      <div className="flex items-center">
        <div className="flex items-center">
          {[1, 2, 3, 4, 5].map((star) => (
            <StarIcon
              key={star}
              className={`h-4 w-4 ${
                star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
              }`}
            />
          ))}
        </div>
        <span className="ml-2 text-sm text-gray-600">
          {rating.toFixed(1)} ({reviewCount} reviews)
        </span>
      </div>
    );
  };

  // Render provider selection view
  const renderProviderSelection = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Book a Service</h1>
        <p className="text-lg text-gray-600">Choose from our verified service providers</p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search providers by name, location, or service..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 overflow-x-auto">
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <button
                  key={category.value}
                  onClick={() => {
                    setSelectedCategory(category.value);
                    fetchProviders();
                  }}
                  className={`flex items-center px-4 py-3 rounded-lg font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === category.value
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <IconComponent className="w-4 h-4 mr-2" />
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Providers Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      ) : filteredProviders.length === 0 ? (
        <div className="text-center py-12">
          <BuildingOfficeIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No providers found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || selectedCategory !== 'all'
              ? 'Try adjusting your search criteria'
              : 'No providers are available at the moment'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProviders.map((provider) => (
            <div
              key={provider._id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleProviderSelect(provider)}
            >
              <div className="p-6">
                {/* Provider Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <img
                      src={provider.profile_picture || '/api/placeholder/60/60'}
                      alt={provider.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className="ml-3">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {provider.business_name || provider.name}
                      </h3>
                      <p className="text-sm text-gray-600 capitalize">
                        {provider.primary_role?.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Available
                  </span>
                </div>

                {/* Provider Info */}
                <div className="space-y-2 mb-4">
                  {provider.location && (
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPinIcon className="w-4 h-4 mr-2" />
                      {provider.location}
                    </div>
                  )}
                  
                  {getProviderRating(provider)}
                  
                  {provider.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {provider.description}
                    </p>
                  )}
                </div>

                {/* Specialties */}
                {provider.specialties && provider.specialties.length > 0 && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1">
                      {provider.specialties.slice(0, 3).map((specialty, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800"
                        >
                          {specialty}
                        </span>
                      ))}
                      {provider.specialties.length > 3 && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                          +{provider.specialties.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleProviderSelect(provider);
                  }}
                  className="w-full flex items-center justify-center px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                >
                  <span>Book Now</span>
                  <ArrowRightIcon className="w-4 h-4 ml-2" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // Render booking success view
  const renderBookingSuccess = () => (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
          <CheckCircleIcon className="h-8 w-8 text-green-600" />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Booking Request Submitted!</h1>
        
        <p className="text-lg text-gray-600 mb-8">
          Your booking request has been sent to {selectedProvider?.name}. 
          They will review your request and respond within 24 hours.
        </p>

        {createdBooking && (
          <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Booking Reference:</span>
                <p className="text-gray-900 font-mono">{createdBooking.booking_reference}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Provider:</span>
                <p className="text-gray-900">{selectedProvider?.name}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Date:</span>
                <p className="text-gray-900">{new Date(createdBooking.booking_date).toLocaleDateString()}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Status:</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  Pending Review
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('/bookings')}
            className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            View My Bookings
          </button>
          <button
            onClick={() => {
              setCurrentView('selection');
              setSelectedProvider(null);
              setCreatedBooking(null);
            }}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Book Another Service
          </button>
        </div>
      </div>
    </div>
  );

  // Main render logic
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please log in to continue</h2>
          <button
            onClick={() => navigate('/signin')}
            className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Render based on current view */}
      {currentView === 'selection' && renderProviderSelection()}
      
      {currentView === 'form' && (
        <div className="py-8">
          <EnhancedBookingForm
            provider={selectedProvider}
            onSuccess={handleBookingSuccess}
            onCancel={handleBookingCancel}
          />
        </div>
      )}
      
      {currentView === 'dashboard' && <EnhancedProviderDashboard />}
      
      {currentView === 'success' && renderBookingSuccess()}
    </div>
  );
};

export default UnifiedBookingPage;