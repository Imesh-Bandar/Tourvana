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
  CurrencyDollarIcon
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


  useEffect(() => {
    fetchTours();
  }, [filters]);

  const fetchTours = async () => {
    try {
      setLoading(true);
      
      // Sample tours data since API might not have tours CRUD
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
            name: 'Sarah Mitchell',
            rating: 4.9,
            experience_years: 10,
            languages: ['English', 'German'],
            specialties: ['Landscape Photography', 'Portrait Photography', 'Photo Editing', 'Camera Techniques']
          },
          highlights: [
            'Visit 3 prime photo locations',
            'Learn professional techniques',
            'Hands-on camera instruction',
            'Golden hour photography',
            'Photo editing tips'
          ],
          includes: ['Professional photographer guide', 'Photography tips sheet', 'Location scouting'],
          excludes: ['Camera equipment', 'Transportation', 'Photo printing'],
          available_dates: ['2024-07-11', '2024-07-12', '2024-07-13'],
          schedule: {
            start_times: ['17:30'],
            days: ['Friday', 'Saturday', 'Sunday']
          }
        }
      ];

      setTours(sampleTours);
    } catch (error) {
      console.error('Error fetching tours:', error);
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
  };

  const handleBookingSuccess = (booking) => {
    toast.success('Tour booked successfully!');
    setShowBookingModal(false);
    navigate('/tourist/dashboard');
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


      {/* Tour Booking Modal */}
      {showBookingModal && selectedTour && (
        <TourBookingModal
          tour={selectedTour}
          onClose={() => setShowBookingModal(false)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
};

export default ToursBrowsePage;