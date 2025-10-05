import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { searchAPI, tourGuideBookingAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import TourBookingModal from '../../components/Booking/TourBookingModal';
import {
  MagnifyingGlassIcon,
  CalendarDaysIcon,
  MapPinIcon,
  StarIcon,
  UserGroupIcon,
  ClockIcon,
  CameraIcon,
  GlobeAltIcon,
  CurrencyDollarIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const ToursBrowsePage = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [tours, setTours] = useState([]);
  const [selectedTour, setSelectedTour] = useState(null);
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


  useEffect(() => {
    fetchTours();
  }, [filters]);

  const fetchTours = async () => {
    try {
      setLoading(true);
      
      // Try to fetch actual tour packages from the API
      try {
        const response = await api.get('/trip-packages');
        if (response.success && response.data && response.data.length > 0) {
          // Transform the data to match the expected format
          const transformedTours = response.data.map(pkg => ({
            _id: pkg._id,
            title: pkg.package_name || pkg.name,
            description: pkg.description,
            tour_type: pkg.tour_type,
            category: pkg.category || 'Adventure',
            duration: pkg.duration?.days || 1,
            location: pkg.destination,
            meeting_point: pkg.meeting_point || 'To be confirmed',
            max_group_size: pkg.max_group_size || 10,
            min_group_size: pkg.min_group_size || 1,
            price_per_person: pkg.price_per_person || 0,
            languages: pkg.languages_offered || ['English'],
            images: [pkg.image_url || '/api/placeholder/400/300'],
            guide: {
              name: pkg.tour_guide_id?.name || 'Professional Guide',
              rating: 4.8,
              experience_years: 5,
              languages: pkg.languages_offered || ['English'],
              specialties: [pkg.tour_type, 'Local Culture']
            },
            highlights: pkg.highlights || [
              'Professional guide',
              'Small group experience',
              'Photo opportunities'
            ],
            includes: pkg.includes || ['Professional guide'],
            excludes: pkg.excludes || ['Transportation'],
            available_dates: pkg.available_dates || [],
            schedule: pkg.schedule || {
              start_times: ['09:00', '14:00'],
              days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
            }
          }));
          setTours(transformedTours);
          return;
        }
      } catch (error) {
        console.log('No tour packages found, using sample data');
      }
      
      // Fallback to sample tours data if API doesn't have data
      const sampleTours = [
        {
          _id: '1',
          title: 'Historic City Walking Tour',
          description: 'Explore the rich history and culture of our beautiful city with an expert local guide. Visit iconic landmarks, hidden gems, and learn fascinating stories.',
          tour_type: 'Walking Tour',
          category: 'Cultural',
          duration: 3, // hours
          location: 'Downtown Historic District',
          meeting_point: 'City Hall Steps',
          max_group_size: 15,
          min_group_size: 2,
          price_per_person: 45.00,
          languages: ['English', 'Spanish', 'French'],
          images: ['/api/placeholder/400/300', '/api/placeholder/400/300'],
          guide: {
            name: 'Maria Rodriguez',
            rating: 4.9,
            experience_years: 8,
            languages: ['English', 'Spanish', 'French'],
            specialties: ['History', 'Architecture', 'Local Culture']
          },
          highlights: [
            'Visit 5 historic landmarks',
            'Learn about local legends',
            'Photo opportunities',
            'Small group experience',
            'Professional guide'
          ],
          includes: ['Professional guide', 'Historical maps', 'Photo stops'],
          excludes: ['Food and drinks', 'Transportation', 'Entrance fees'],
          available_dates: ['2024-07-01', '2024-07-02', '2024-07-03'],
          schedule: {
            start_times: ['09:00', '14:00', '16:00'],
            days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
          }
        },
        {
          _id: '2',
          title: 'Mountain Adventure Hiking Tour',
          description: 'Experience breathtaking mountain views and pristine nature on this guided hiking adventure. Perfect for outdoor enthusiasts of all skill levels.',
          tour_type: 'Adventure Tour',
          category: 'Outdoor',
          duration: 6, // hours
          location: 'Rocky Mountain National Park',
          meeting_point: 'Visitor Center Parking Lot',
          max_group_size: 8,
          min_group_size: 3,
          price_per_person: 125.00,
          languages: ['English'],
          images: ['/api/placeholder/400/300', '/api/placeholder/400/300'],
          guide: {
            name: 'Jake Thompson',
            rating: 4.8,
            experience_years: 12,
            languages: ['English'],
            specialties: ['Mountain Hiking', 'Wildlife', 'Photography', 'Safety']
          },
          highlights: [
            'Scenic mountain trails',
            'Wildlife spotting opportunities',
            'Professional photography tips',
            'Lunch with a view',
            'All skill levels welcome'
          ],
          includes: ['Professional guide', 'Safety equipment', 'Trail lunch', 'Water bottles'],
          excludes: ['Transportation to meeting point', 'Personal hiking gear', 'Tips'],
          available_dates: ['2024-07-05', '2024-07-06', '2024-07-07'],
          schedule: {
            start_times: ['08:00'],
            days: ['Friday', 'Saturday', 'Sunday']
          }
        },
        {
          _id: '3',
          title: 'Culinary Food Tour Experience',
          description: 'Taste your way through the city\'s best local cuisine. Visit authentic restaurants, street food vendors, and hidden culinary gems.',
          tour_type: 'Food Tour',
          category: 'Culinary',
          duration: 4, // hours
          location: 'Food District & Local Markets',
          meeting_point: 'Central Market Entrance',
          max_group_size: 12,
          min_group_size: 4,
          price_per_person: 89.00,
          languages: ['English', 'Italian'],
          images: ['/api/placeholder/400/300', '/api/placeholder/400/300'],
          guide: {
            name: 'Chef Antonio Rossi',
            rating: 4.7,
            experience_years: 15,
            languages: ['English', 'Italian'],
            specialties: ['Local Cuisine', 'Food History', 'Cooking Techniques', 'Wine Pairing']
          },
          highlights: [
            'Visit 6 authentic eateries',
            'Taste 12+ local specialties',
            'Meet local chefs and vendors',
            'Learn cooking secrets',
            'Wine and food pairings'
          ],
          includes: ['Professional guide', 'All food tastings', 'Local beverages', 'Recipe cards'],
          excludes: ['Additional drinks', 'Transportation', 'Gratuities'],
          available_dates: ['2024-07-08', '2024-07-09', '2024-07-10'],
          schedule: {
            start_times: ['11:00', '15:00'],
            days: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
          }
        },
        {
          _id: '4',
          title: 'Sunset Photography Workshop Tour',
          description: 'Capture stunning sunset photos at the most picturesque locations in the city. Learn professional photography techniques from an expert photographer.',
          tour_type: 'Photography Tour',
          category: 'Educational',
          duration: 3.5, // hours
          location: 'Scenic Viewpoints & Waterfront',
          meeting_point: 'Photography Studio',
          max_group_size: 6,
          min_group_size: 2,
          price_per_person: 95.00,
          languages: ['English', 'German'],
          images: ['/api/placeholder/400/300', '/api/placeholder/400/300'],
          guide: {
            name: pkg.guide_id?.name || 'Tour Guide',
            rating: pkg.average_rating || 4.5,
            email: pkg.guide_id?.email,
            phone: pkg.guide_id?.contact_number,
            id: pkg.guide_id?._id,
            languages: pkg.languages_offered || ['English'],
            specialties: []
          },
          highlights: pkg.highlights || [],
          includes: pkg.inclusions || [],
          excludes: pkg.exclusions || [],
          available_dates: pkg.available_dates || [],
          is_active: pkg.is_active !== false,
          package_id: pkg._id,
          duration_days: pkg.duration?.days || 1,
          duration_nights: pkg.duration?.nights || 0,
          transportation_included: pkg.transportation_included,
          accommodation_included: pkg.accommodation_included,
          meals_included: pkg.meals_included,
          difficulty_level: pkg.difficulty_level
        }));
        
        // Filter only active tours
        const activeTours = mappedTours.filter(tour => tour.is_active);
        setTours(activeTours);
      } else {
        setTours([]);
        console.error('Invalid response format:', response);
      }
    } catch (error) {
      console.error('Error fetching tours:', error);
      setTours([]);
      toast.error('Failed to load tours. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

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
      preferred_language: tour.languages[0] || 'English',
      pickup_location: ''
    });
  };

  const updateTravelerCount = (count) => {
    const newNames = Array(count).fill('').map((_, i) => bookingData.traveler_names[i] || '');
    setBookingData(prev => ({
      ...prev,
      number_of_travelers: count,
      traveler_names: newNames
    }));
  };

  const updateTravelerNames = (index, name) => {
    const newNames = [...bookingData.traveler_names];
    newNames[index] = name;
    setBookingData(prev => ({
      ...prev,
      traveler_names: newNames
    }));
  };

  const calculateTotalPrice = () => {
    if (!selectedTour) return 0;
    return selectedTour.price_per_person * bookingData.number_of_travelers;
  };

  const submitBooking = async () => {
    if (!selectedTour) return;

    if (!bookingData.tour_date) {
      toast.error('Please select a tour date');
      return;
    }

    try {
      const booking = {
        tour_guide_id: selectedTour.guide.id || selectedTour.guide_id?._id,
        booking_type: 'package',
        package_id: selectedTour.package_id || selectedTour._id,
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Browse Tours & Experiences</h1>
          <p className="text-gray-600 mt-1">Discover amazing tours and unique experiences with local guides</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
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

        {/* Tours Grid */}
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

      {/* Enhanced Booking Modal */}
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