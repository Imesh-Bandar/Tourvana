// ============================================================================
// IMPORT SECTION
// ============================================================================
// React core and routing
import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// Context and services
import { AuthContext } from '../../context/AuthContext';
import { tourGuideBookingAPI } from '../../services/api';
import * as API from '../../services/api';
import { toast } from 'react-hot-toast';

// Components
import TourBookingModal from '../../components/Booking/TourBookingModal';

// Heroicons for UI elements
import {
  MagnifyingGlassIcon,   // Search icon
  CalendarDaysIcon,      // Calendar icon
  MapPinIcon,            // Location icon
  StarIcon,              // Rating star icon
  UserGroupIcon,         // People/group icon
  ClockIcon,             // Time/duration icon
  CameraIcon,            // Photography icon
  GlobeAltIcon,          // Language/globe icon
  CurrencyDollarIcon,    // Price icon
  CheckCircleIcon        // Checkmark icon
} from '@heroicons/react/24/outline';

// ============================================================================
// TOURS BROWSE PAGE COMPONENT
// ============================================================================
/**
 * ToursBrowsePage Component
 * 
 * Browse and book tour packages with advanced filtering.
 * Features:
 * - Tour package listings from backend
 * - Search and filter functionality
 * - Tour type filtering
 * - Duration and location filtering
 * - Booking modal integration
 * 
 * @component
 */
const ToursBrowsePage = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  // Data states
  const [loading, setLoading] = useState(false);
  const [tours, setTours] = useState([]);                    // All tour packages
  const [selectedTour, setSelectedTour] = useState(null);    // Currently selected tour
  const [showBookingModal, setShowBookingModal] = useState(false);

  const [filters, setFilters] = useState({
    search_query: '',
    location: '',
    tour_type: '',
    date: '',
    duration: '',
    price_range: '',
    group_size: '',
    language: ''
  });

  const [bookingData, setBookingData] = useState({
    tour_date: '',
    number_of_travelers: 1,
    traveler_names: [''],
    special_requests: '',
    preferred_language: 'English',
    pickup_location: ''
  });


  // ============================================================================
  // LIFECYCLE HOOKS
  // ============================================================================
  
  /**
   * Fetch tours when filters change
   */
  useEffect(() => {
    fetchTours();
  }, [filters]);

  // ============================================================================
  // API FUNCTIONS
  // ============================================================================
  
  /**
   * Fetches all tour packages from backend API
   * Formats the data for display in the UI
   */
  const fetchTours = async () => {
    try {
      setLoading(true);
      // Try real API first (public endpoint)
      const response = await API.default.get('/trip-packages');
      const rawPackages = Array.isArray(response?.data?.packages)
        ? response.data.packages
        : Array.isArray(response?.data)
          ? response.data
          : [];

      if (Array.isArray(rawPackages)) {
        const formatted = rawPackages.map(pkg => ({
          _id: pkg._id,
          title: pkg.package_name,
          description: pkg.description,
          tour_type: pkg.tour_type,
          category: (pkg.tour_type || '').charAt(0).toUpperCase() + (pkg.tour_type || '').slice(1),
          duration: pkg.duration?.days || 1,
          location: pkg.destination,
          meeting_point: 'Pickup details after booking',
          max_group_size: pkg.max_group_size,
          min_group_size: pkg.min_group_size,
          price_per_person: pkg.price_per_person,
          languages: pkg.languages_offered || ['English'],
          images: pkg.images && pkg.images.length > 0 ? pkg.images : ['/api/placeholder/400/300'],
          guide: {
            name: 'Sarah Mitchell',
            rating: 4.9,
            experience_years: 7,
            languages: ['English', 'German'],
            specialties: ['Photography', 'Landscape', 'Golden Hour', 'Composition']
          },
          highlights: [
            'Capture stunning sunset photos',
            'Professional photography tips',
            'Visit 4 scenic locations',
            'Small intimate group',
            'Photo editing basics'
          ],
          includes: ['Professional photographer guide', 'Photography tips handout', 'Transportation between spots'],
          excludes: ['Camera equipment', 'Photo prints', 'Editing software'],
          available_dates: ['2024-07-11', '2024-07-12', '2024-07-13'],
          schedule: {
            start_times: ['17:00'], // Sunset tour
            days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
          }
        })); // <-- FIX: close map callback here
        setTours(formatted);
      } else {
        setTours([]);
      }
    } catch (error) {
      console.error('Error fetching tours:', error);
      setTours([]);
    } finally {
      setLoading(false);
    }
  };

  // ============================================================================
  // FILTER FUNCTIONS
  // ============================================================================
  
  /**
   * Updates a specific filter value
   * @param {String} key - Filter key to update
   * @param {any} value - New filter value
   */
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // ============================================================================
  // BOOKING FUNCTIONS
  // ============================================================================
  
  /**
   * Handles tour booking action
   * Validates user authentication and role before opening booking modal
   * @param {Object} tour - Tour package object
   */
  const handleBookTour = (tour) => {
    if (!user) {
      toast.error('Please login to book tours');
      navigate('/signin');
      return;
    }

    if (user.primary_role !== 'tourist') {
      toast.error('Only tourists can book tours');
      return;
    }

    setSelectedTour(tour);
    setShowBookingModal(true);
    // Reset booking data when opening modal
    setBookingData({
      tour_date: '',
      number_of_travelers: 1,
      traveler_names: [''],
      special_requests: '',
      preferred_language: (tour.languages && tour.languages[0]) || 'English',
      pickup_location: ''
    });
  };

  /**
   * Updates the number of travelers in booking form
   * Adjusts the traveler names array accordingly
   * @param {Number} count - Number of travelers
   */
  const updateTravelerCount = (count) => {
    const newNames = Array(count).fill('').map((_, i) => bookingData.traveler_names[i] || '');
    setBookingData(prev => ({
      ...prev,
      number_of_travelers: count,
      traveler_names: newNames
    }));
  };

  /**
   * Updates a specific traveler's name
   * @param {Number} index - Traveler index in the array
   * @param {String} name - Traveler's name
   */
  const updateTravelerNames = (index, name) => {
    const newNames = [...bookingData.traveler_names];
    newNames[index] = name;
    setBookingData(prev => ({
      ...prev,
      traveler_names: newNames
    }));
  };

  /**
   * Calculates total booking price
   * @returns {Number} Total price (price per person × number of travelers)
   */
  const calculateTotalPrice = () => {
    if (!selectedTour) return 0;
    return selectedTour.price_per_person * bookingData.number_of_travelers;
  };

  /**
   * Submits the tour booking to backend API
   * Creates booking with all traveler details and preferences
   */
  const submitBooking = async () => {
    if (!selectedTour) return;

    if (!bookingData.tour_date) {
      toast.error('Please select a tour date');
      return;
    }

    try {
      const booking = {
        tour_guide_id: selectedTour.guide_id?._id || selectedTour.guide_id || selectedTour.guide?.id || ('guide_' + selectedTour._id),
        booking_type: 'custom',
        tour_type: selectedTour.tour_type,
        destination: selectedTour.location,
        start_date: bookingData.tour_date,
        end_date: bookingData.tour_date, // For single day tours
        duration_days: selectedTour.duration_days || 1,
        number_of_people: bookingData.number_of_travelers,
        number_of_travelers: bookingData.number_of_travelers,
        base_price: selectedTour.price_per_person,
        total_amount: calculateTotalPrice(),
        travelers: bookingData.traveler_names.filter(name => name.trim()).map(name => ({ name })),
        special_requests: bookingData.special_requests,
        language_preference: bookingData.preferred_language,
        pickup_location: bookingData.pickup_location || selectedTour.meeting_point,
      };

      console.log('Submitting tour booking:', booking);
      const response = await tourGuideBookingAPI.createBooking(booking);
      
      if (response.success) {
        toast.success('Tour booked successfully!');
        setShowBookingModal(false);
        navigate('/tourist/bookings');
      }
    } catch (error) {
      console.error('Error booking tour:', error);
      toast.error(error.message || 'Failed to book tour. Please try again.');
    }
  };

  const filteredTours = tours.filter(tour => {
    if (filters.search_query && !tour.title.toLowerCase().includes(filters.search_query.toLowerCase()) &&
        !tour.description.toLowerCase().includes(filters.search_query.toLowerCase())) {
      return false;
    }
    if (filters.location && !tour.location.toLowerCase().includes(filters.location.toLowerCase())) {
      return false;
    }
    if (filters.tour_type && tour.tour_type !== filters.tour_type) {
      return false;
    }
    if (filters.duration && tour.duration > parseInt(filters.duration)) {
      return false;
    }
    return true;
  });

  // ============================================================================
  // UI RENDERING
  // ============================================================================
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* ========================================
          HEADER SECTION
          Page title and description
      ======================================== */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Browse Tours & Experiences</h1>
          <p className="text-gray-600 mt-1">Discover amazing tours and unique experiences with local guides</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ========================================
            FILTERS SECTION
            Search, location, type, and date filters
        ======================================== */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search tours..."
                  value={filters.search_query}
                  onChange={(e) => handleFilterChange('search_query', e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <input
                type="text"
                placeholder="Enter location"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tour Type</label>
              <select
                value={filters.tour_type}
                onChange={(e) => handleFilterChange('tour_type', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              >
                <option value="">All Types</option>
                <option value="Walking Tour">Walking Tour</option>
                <option value="Adventure Tour">Adventure Tour</option>
                <option value="Food Tour">Food Tour</option>
                <option value="Photography Tour">Photography Tour</option>
                <option value="Cultural Tour">Cultural Tour</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Max Duration</label>
              <select
                value={filters.duration}
                onChange={(e) => handleFilterChange('duration', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Any Duration</option>
                <option value="3">Up to 3 hours</option>
                <option value="6">Up to 6 hours</option>
                <option value="8">Full day</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={filters.date}
                onChange={(e) => handleFilterChange('date', e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>
        </div>

        {/* ========================================
            TOURS GRID
            Displays all filtered tour packages
        ======================================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            <div className="col-span-full text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            </div>
          ) : filteredTours.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <GlobeAltIcon className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Tours Found</h3>
              <p className="text-gray-500">Try adjusting your search filters</p>
            </div>
          ) : (
            filteredTours.map((tour) => (
              <div key={tour._id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <img
                  src={tour.images[0]}
                  alt={tour.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{tour.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs">
                          {tour.tour_type}
                        </span>
                        <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs">
                          {tour.category}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-orange-600">${tour.price_per_person}</p>
                      <p className="text-xs text-gray-500">per person</p>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{tour.description}</p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <ClockIcon className="w-4 h-4" />
                      <span>{tour.duration} hours</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPinIcon className="w-4 h-4" />
                      <span>{tour.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <UserGroupIcon className="w-4 h-4" />
                      <span>Max {tour.max_group_size} people</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <GlobeAltIcon className="w-4 h-4" />
                      <span>{tour.languages.join(', ')}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <StarIcon className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm text-gray-600">{tour.guide.rating}</span>
                      <span className="text-sm text-gray-500">• {tour.guide.name}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {tour.highlights.slice(0, 3).map((highlight, index) => (
                      <span key={index} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                        {highlight}
                      </span>
                    ))}
                    {tour.highlights.length > 3 && (
                      <span className="text-xs text-gray-500">+{tour.highlights.length - 3} more</span>
                    )}
                  </div>

                  <button
                    onClick={() => handleBookTour(tour)}
                    className="w-full py-2 px-4 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium"
                  >
                    Book This Tour
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ========================================
          BOOKING MODAL
          Tour booking form with traveler details
      ======================================== */}
      {showBookingModal && selectedTour && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-pink-500 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">🗺️</span>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{selectedTour.title}</h2>
                    <p className="text-gray-600 flex items-center gap-2 mt-1">
                      <MapPinIcon className="w-4 h-4" />
                      {selectedTour.location}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                      <ClockIcon className="w-4 h-4" />
                      Duration: {selectedTour.duration} hours
                    </p>
                    <p className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                      <UserGroupIcon className="w-4 h-4" />
                      Max {selectedTour.max_group_size} people
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold w-8 h-8 flex items-center justify-center"
                >
                  ×
                </button>
              </div>

              {/* Tour Highlights */}
              <div className="mb-6 p-4 bg-orange-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Tour Highlights</h3>
                <div className="grid grid-cols-2 gap-2">
                  {selectedTour.highlights.slice(0, 4).map((highlight, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-gray-700">
                      <CheckCircleIcon className="w-4 h-4 text-green-500" />
                      {highlight}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                {/* Booking Form */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <CalendarDaysIcon className="w-4 h-4 inline mr-1" />
                      Tour Date *
                    </label>
                    <input
                      type="date"
                      value={bookingData.tour_date}
                      onChange={(e) => setBookingData(prev => ({...prev, tour_date: e.target.value}))}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <UserGroupIcon className="w-4 h-4 inline mr-1" />
                      Number of Travelers *
                    </label>
                    <select
                      value={bookingData.number_of_travelers}
                      onChange={(e) => updateTravelerCount(parseInt(e.target.value))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    >
                      {[...Array(Math.min(selectedTour.max_group_size, 10))].map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1} traveler{i > 0 ? 's' : ''} - ${(selectedTour.price_per_person * (i + 1)).toFixed(2)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Traveler Information *
                  </label>
                  <div className="space-y-3">
                    {bookingData.traveler_names.map((name, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-semibold">
                          {index + 1}
                        </div>
                        <input
                          type="text"
                          placeholder={`Full name of traveler ${index + 1}`}
                          value={name}
                          onChange={(e) => updateTravelerNames(index, e.target.value)}
                          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                          required
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <GlobeAltIcon className="w-4 h-4 inline mr-1" />
                      Preferred Language
                    </label>
                    <select
                      value={bookingData.preferred_language}
                      onChange={(e) => setBookingData(prev => ({...prev, preferred_language: e.target.value}))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    >
                      {selectedTour.languages.map((language, index) => (
                        <option key={index} value={language}>{language}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <MapPinIcon className="w-4 h-4 inline mr-1" />
                      Pickup Location
                    </label>
                    <input
                      type="text"
                      placeholder={`Default: ${selectedTour.meeting_point}`}
                      value={bookingData.pickup_location}
                      onChange={(e) => setBookingData(prev => ({...prev, pickup_location: e.target.value}))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special Requests
                  </label>
                  <textarea
                    value={bookingData.special_requests}
                    onChange={(e) => setBookingData(prev => ({...prev, special_requests: e.target.value}))}
                    placeholder="Any dietary restrictions, accessibility needs, or special requests..."
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                {/* Pricing Summary */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Booking Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Price per person:</span>
                      <span className="font-medium">${selectedTour.price_per_person}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Number of travelers:</span>
                      <span className="font-medium">{bookingData.number_of_travelers}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-medium">{selectedTour.duration} hours</span>
                    </div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
                        <span className="text-2xl font-bold text-orange-600">${calculateTotalPrice().toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-2">
                  <button
                    onClick={() => setShowBookingModal(false)}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={submitBooking}
                    disabled={!bookingData.tour_date || bookingData.traveler_names.some(name => !name.trim())}
                    className="flex-2 px-8 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircleIcon className="w-5 h-5" />
                    Confirm Booking
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ToursBrowsePage;