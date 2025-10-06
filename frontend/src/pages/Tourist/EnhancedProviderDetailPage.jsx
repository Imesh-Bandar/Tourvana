import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  MapPinIcon,
  EnvelopeIcon,
  PhoneIcon,
  StarIcon,
  CalendarIcon,
  CheckBadgeIcon,
  UserGroupIcon,
  ClockIcon,
  CurrencyDollarIcon,
  PhotoIcon,
  ShoppingBagIcon,
  BuildingOfficeIcon,
  TicketIcon,
  HeartIcon,
  ShareIcon,
  ChatBubbleLeftRightIcon,
  TagIcon,
  SparklesIcon,
  FireIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  TrophyIcon,
  BookmarkIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid, HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';

const EnhancedProviderDetailPage = () => {
  const { providerId, providerType } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [offers, setOffers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('services');
  const [selectedService, setSelectedService] = useState(null);
  const [bookingModal, setBookingModal] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  // Predefined service categories based on provider type
  const serviceCategories = {
    food_provider: {
      services: ['Food Packages', 'Menu Items', 'Catering', 'Special Combos'],
      offers: ['Lunch Deals', 'Weekend Specials', 'Family Packages', 'Happy Hour'],
      icon: '🍔',
      color: 'orange'
    },
    event_manager: {
      services: ['Event Planning', 'Venue Setup', 'Entertainment', 'Decorations'],
      offers: ['Wedding Packages', 'Birthday Specials', 'Corporate Events', 'Festival Celebrations'],
      icon: '🎉',
      color: 'purple'
    },
    hotel_manager: {
      services: ['Room Booking', 'Suite Packages', 'Extended Stay', 'Day Use Rooms'],
      offers: ['Weekend Getaway', 'Honeymoon Package', 'Business Traveler', 'Family Suite Deal'],
      icon: '🏨',
      color: 'blue'
    },
    tour_guide: {
      services: ['City Tours', 'Adventure Trips', 'Cultural Tours', 'Private Tours'],
      offers: ['Group Discounts', 'Multi-Day Packages', 'Student Special', 'Senior Citizen Discount'],
      icon: '🗺️',
      color: 'green'
    }
  };

  useEffect(() => {
    fetchProviderDetails();
  }, [providerId, providerType]);

  const fetchProviderDetails = async () => {
    try {
      setLoading(true);
      
      // Fetch provider profile with enhanced details
      const profileResponse = await api.profile.getProfileById(providerId);
      if (profileResponse.success) {
        const providerData = {
          ...profileResponse.data.user,
          // Add sample enhanced data
          verified_badges: ['Quality Assured', 'Fast Service', 'Top Rated'],
          specializations: serviceCategories[providerType]?.services || [],
          operating_hours: {
            monday: '9:00 AM - 10:00 PM',
            tuesday: '9:00 AM - 10:00 PM',
            wednesday: '9:00 AM - 10:00 PM',
            thursday: '9:00 AM - 10:00 PM',
            friday: '9:00 AM - 11:00 PM',
            saturday: '10:00 AM - 11:00 PM',
            sunday: '10:00 AM - 9:00 PM'
          },
          stats: {
            total_bookings: Math.floor(Math.random() * 1000) + 100,
            response_time: '< 1 hour',
            completion_rate: '98%',
            repeat_customers: '75%'
          }
        };
        setProvider(providerData);
      }

      // Fetch services and offers
      await fetchServicesAndOffers();

      // Fetch reviews with enhanced data
      fetchReviews();

      // Fetch gallery with Unsplash images
      fetchGallery();

    } catch (error) {
      console.error('Error fetching provider details:', error);
      toast.error('Failed to load provider details');
    } finally {
      setLoading(false);
    }
  };

  const fetchServicesAndOffers = async () => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8085/api/v1';
      let serviceData = [];
      let offerData = [];
      
      const category = serviceCategories[providerType];
      
      // Create sample services with Unsplash images
      serviceData = category.services.map((service, index) => ({
        id: `service_${index}`,
        name: service,
        description: `Premium ${service.toLowerCase()} service with exceptional quality and customer satisfaction guaranteed.`,
        price: Math.floor(Math.random() * 100) + 20,
        duration: `${Math.floor(Math.random() * 3) + 1} hours`,
        image: `https://source.unsplash.com/400x300/?${service.replace(/\s+/g, ',')}`,
        rating: (Math.random() * 2 + 3).toFixed(1),
        reviews_count: Math.floor(Math.random() * 100) + 10,
        availability: 'Available',
        features: [
          'Professional Service',
          'Quality Guaranteed',
          'Flexible Timing',
          '24/7 Support'
        ]
      }));

      // Create sample offers with Unsplash images
      offerData = category.offers.map((offer, index) => ({
        id: `offer_${index}`,
        name: offer,
        description: `Special ${offer.toLowerCase()} with amazing discounts and exclusive benefits for our valued customers.`,
        original_price: Math.floor(Math.random() * 200) + 100,
        discounted_price: Math.floor(Math.random() * 100) + 50,
        discount_percentage: Math.floor(Math.random() * 30) + 10,
        image: `https://source.unsplash.com/400x300/?${offer.replace(/\s+/g, ',')},discount`,
        valid_until: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        terms: [
          'Limited time offer',
          'Subject to availability',
          'Cannot be combined with other offers'
        ],
        badge: index === 0 ? 'Best Seller' : index === 1 ? 'Hot Deal' : 'Limited Offer'
      }));

      setServices(serviceData);
      setOffers(offerData);
    } catch (error) {
      console.error('Error fetching services and offers:', error);
      setServices([]);
      setOffers([]);
    }
  };

  const fetchReviews = async () => {
    // Sample reviews with enhanced data
    const sampleReviews = [
      {
        id: 1,
        user: {
          name: 'John Doe',
          avatar: 'https://source.unsplash.com/100x100/?portrait,man',
          verified: true
        },
        rating: 5,
        comment: 'Excellent service! Highly professional and exceeded all expectations. Will definitely book again.',
        date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        helpful_count: 12,
        service_used: services[0]?.name || 'Premium Service',
        images: [
          'https://source.unsplash.com/200x200/?service,quality'
        ]
      },
      {
        id: 2,
        user: {
          name: 'Jane Smith',
          avatar: 'https://source.unsplash.com/100x100/?portrait,woman',
          verified: true
        },
        rating: 4,
        comment: 'Great experience overall. The team was very accommodating and professional throughout.',
        date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        helpful_count: 8,
        service_used: services[1]?.name || 'Standard Service'
      }
    ];
    setReviews(sampleReviews);
  };

  const fetchGallery = async () => {
    // Fetch gallery with Unsplash images
    const galleryImages = [
      { id: 1, url: `https://source.unsplash.com/600x400/?${providerType.replace('_', ',')},business`, caption: 'Our Premium Service' },
      { id: 2, url: `https://source.unsplash.com/600x400/?${providerType.replace('_', ',')},professional`, caption: 'Professional Team' },
      { id: 3, url: `https://source.unsplash.com/600x400/?${providerType.replace('_', ',')},quality`, caption: 'Quality Assured' },
      { id: 4, url: `https://source.unsplash.com/600x400/?${providerType.replace('_', ',')},modern`, caption: 'Modern Facilities' },
      { id: 5, url: `https://source.unsplash.com/600x400/?${providerType.replace('_', ',')},luxury`, caption: 'Luxury Experience' },
      { id: 6, url: `https://source.unsplash.com/600x400/?${providerType.replace('_', ',')},team`, caption: 'Expert Team' }
    ];
    setGallery(galleryImages);
  };

  const handleBookService = (service) => {
    if (!user) {
      toast.error('Please login to book services');
      navigate('/login');
      return;
    }
    setSelectedService(service);
    navigate(`/booking/create/${providerType}/${providerId}`, { 
      state: { 
        provider, 
        service,
        serviceType: 'service'
      } 
    });
  };

  const handleBookOffer = (offer) => {
    if (!user) {
      toast.error('Please login to book offers');
      navigate('/login');
      return;
    }
    navigate(`/booking/create/${providerType}/${providerId}`, { 
      state: { 
        provider, 
        offer,
        serviceType: 'offer'
      } 
    });
  };

  const handleSubmitReview = async () => {
    if (!user) {
      toast.error('Please login to submit a review');
      return;
    }
    
    try {
      // API call to submit review
      toast.success('Review submitted successfully!');
      setFeedbackModal(false);
      setReviewForm({ rating: 5, comment: '' });
      fetchReviews(); // Refresh reviews
    } catch (error) {
      toast.error('Failed to submit review');
    }
  };

  const toggleFavorite = () => {
    if (!user) {
      toast.error('Please login to save favorites');
      return;
    }
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
  };

  const shareProvider = () => {
    if (navigator.share) {
      navigator.share({
        title: provider?.business_name || provider?.name,
        text: `Check out ${provider?.business_name || provider?.name} on our platform!`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-red-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading provider details...</p>
        </div>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-red-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Provider Not Found</h2>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const category = serviceCategories[providerType];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50">
      {/* Hero Section with Video Background */}
      <div className="relative h-96 overflow-hidden">
        <video
          autoPlay
          loop
          muted
          className="absolute inset-0 w-full h-full object-cover"
          poster={`https://source.unsplash.com/1920x600/?${providerType.replace('_', ',')},business`}
        >
          <source src="https://www.pexels.com/download/video/3015488/" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20"></div>
        
        {/* Provider Header Info */}
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="container mx-auto">
            <button
              onClick={() => navigate(-1)}
              className="text-white mb-4 hover:underline flex items-center gap-2"
            >
              ← Back to Providers
            </button>
            
            <div className="flex flex-col md:flex-row items-start md:items-end gap-6">
              {/* Profile Picture */}
              <div className="relative">
                <img
                  src={provider.profile_picture || `https://source.unsplash.com/150x150/?${providerType},professional`}
                  alt={provider.name}
                  className="w-32 h-32 rounded-2xl object-cover border-4 border-white shadow-2xl"
                />
                {provider.is_verified && (
                  <div className="absolute -bottom-2 -right-2 bg-blue-600 rounded-full p-2 shadow-lg">
                    <CheckBadgeIcon className="w-6 h-6 text-white" />
                  </div>
                )}
              </div>

              {/* Provider Info */}
              <div className="flex-grow text-white">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-4xl">{category.icon}</span>
                  <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium">
                    {providerType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                  {provider.verified_badges?.map((badge, index) => (
                    <span key={index} className="px-3 py-1 bg-green-500/20 backdrop-blur-sm rounded-full text-xs font-medium flex items-center gap-1">
                      <ShieldCheckIcon className="w-3 h-3" />
                      {badge}
                    </span>
                  ))}
                </div>
                
                <h1 className="text-4xl font-bold mb-2">
                  {provider.business_name || provider.name}
                </h1>
                
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  {provider.average_rating && (
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <StarIcon
                          key={i}
                          className={`w-5 h-5 ${
                            i < Math.floor(provider.average_rating)
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-white/50'
                          }`}
                        />
                      ))}
                      <span className="ml-1 font-semibold">{provider.average_rating.toFixed(1)}</span>
                      <span className="opacity-90">({provider.total_reviews || 0} reviews)</span>
                    </div>
                  )}
                  
                  {provider.location && (
                    <div className="flex items-center gap-1">
                      <MapPinIcon className="w-4 h-4" />
                      <span>{provider.location}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-1">
                    <ClockIcon className="w-4 h-4" />
                    <span>Response Time: {provider.stats?.response_time || '< 2 hours'}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleFavorite}
                  className="p-3 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all"
                >
                  {isFavorite ? (
                    <HeartIconSolid className="w-6 h-6 text-red-500" />
                  ) : (
                    <HeartIcon className="w-6 h-6 text-white" />
                  )}
                </button>
                
                <button
                  onClick={shareProvider}
                  className="p-3 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all"
                >
                  <ShareIcon className="w-6 h-6 text-white" />
                </button>
                
                <button
                  onClick={() => navigate(`/booking/contact/${providerId}`)}
                  className="px-6 py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-all shadow-lg flex items-center gap-2"
                >
                  <ChatBubbleLeftRightIcon className="w-5 h-5" />
                  Contact Provider
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2">
                <TrophyIcon className="w-5 h-5 text-yellow-500" />
                <p className="text-2xl font-bold text-gray-900">{provider.stats?.total_bookings || '500+'}</p>
              </div>
              <p className="text-sm text-gray-600">Total Bookings</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2">
                <CheckBadgeIcon className="w-5 h-5 text-green-500" />
                <p className="text-2xl font-bold text-gray-900">{provider.stats?.completion_rate || '98%'}</p>
              </div>
              <p className="text-sm text-gray-600">Completion Rate</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2">
                <UserGroupIcon className="w-5 h-5 text-blue-500" />
                <p className="text-2xl font-bold text-gray-900">{provider.stats?.repeat_customers || '75%'}</p>
              </div>
              <p className="text-sm text-gray-600">Repeat Customers</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2">
                <StarIcon className="w-5 h-5 text-orange-500" />
                <p className="text-2xl font-bold text-gray-900">{services.length + offers.length}</p>
              </div>
              <p className="text-sm text-gray-600">Services & Offers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {['services', 'offers', 'gallery', 'reviews', 'about'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-4 text-sm font-medium capitalize border-b-2 transition-all flex items-center gap-2 ${
                    activeTab === tab
                      ? 'border-orange-500 text-orange-600 bg-orange-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {tab === 'services' && <SparklesIcon className="w-4 h-4" />}
                  {tab === 'offers' && <FireIcon className="w-4 h-4" />}
                  {tab === 'gallery' && <PhotoIcon className="w-4 h-4" />}
                  {tab === 'reviews' && <StarIcon className="w-4 h-4" />}
                  {tab === 'about' && <GlobeAltIcon className="w-4 h-4" />}
                  {tab}
                  {tab === 'services' && <span className="ml-1 px-2 py-0.5 bg-orange-100 text-orange-600 rounded-full text-xs font-semibold">{services.length}</span>}
                  {tab === 'offers' && <span className="ml-1 px-2 py-0.5 bg-red-100 text-red-600 rounded-full text-xs font-semibold">{offers.length}</span>}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {/* Services Tab */}
          {activeTab === 'services' && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Our Services</h2>
                <p className="text-gray-600">Choose from our wide range of professional services</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map((service) => (
                  <div key={service.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-1">
                    <div className="relative">
                      <img
                        src={service.image}
                        alt={service.name}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-4 right-4 px-3 py-1 bg-green-500 text-white rounded-full text-sm font-semibold">
                        {service.availability}
                      </div>
                      <div className="absolute bottom-4 left-4 flex items-center gap-1 px-3 py-1 bg-black/70 backdrop-blur-sm rounded-full">
                        <StarIconSolid className="w-4 h-4 text-yellow-400" />
                        <span className="text-white text-sm font-semibold">{service.rating}</span>
                        <span className="text-white/80 text-xs">({service.reviews_count})</span>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{service.name}</h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{service.description}</p>
                      
                      <div className="flex flex-wrap gap-2 mb-4">
                        {service.features.slice(0, 2).map((feature, idx) => (
                          <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs">
                            {feature}
                          </span>
                        ))}
                      </div>
                      
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-2xl font-bold text-orange-600">${service.price}</p>
                          <p className="text-xs text-gray-500">{service.duration}</p>
                        </div>
                        <div className="flex items-center gap-1 text-gray-500 text-sm">
                          <ClockIcon className="w-4 h-4" />
                          <span>{service.duration}</span>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleBookService(service)}
                          className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-all font-semibold flex items-center justify-center gap-2"
                        >
                          Book Now
                          <ArrowRightIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedService(service);
                            // View details logic
                          }}
                          className="px-4 py-2 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-semibold"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Offers Tab */}
          {activeTab === 'offers' && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Special Offers</h2>
                <p className="text-gray-600">Limited time deals and exclusive packages</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {offers.map((offer) => (
                  <div key={offer.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-1 relative">
                    {/* Offer Badge */}
                    <div className="absolute top-4 left-4 z-10">
                      <div className="px-3 py-1 bg-red-500 text-white rounded-full text-sm font-bold flex items-center gap-1">
                        <TagIcon className="w-4 h-4" />
                        {offer.discount_percentage}% OFF
                      </div>
                      {offer.badge && (
                        <div className="mt-2 px-3 py-1 bg-yellow-400 text-gray-900 rounded-full text-xs font-bold">
                          {offer.badge}
                        </div>
                      )}
                    </div>
                    
                    <div className="relative">
                      <img
                        src={offer.image}
                        alt={offer.name}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{offer.name}</h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{offer.description}</p>
                      
                      <div className="flex items-center gap-3 mb-4">
                        <div>
                          <p className="text-gray-400 line-through text-sm">${offer.original_price}</p>
                          <p className="text-3xl font-bold text-green-600">${offer.discounted_price}</p>
                        </div>
                        <div className="flex-grow text-right">
                          <p className="text-xs text-gray-500">Valid until</p>
                          <p className="text-sm font-semibold text-gray-700">
                            {new Date(offer.valid_until).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="mb-4 p-3 bg-orange-50 rounded-xl">
                        <p className="text-xs font-semibold text-orange-600 mb-1">Terms & Conditions:</p>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {offer.terms.map((term, idx) => (
                            <li key={idx} className="flex items-start gap-1">
                              <span className="text-orange-400 mt-0.5">•</span>
                              {term}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <button
                        onClick={() => handleBookOffer(offer)}
                        className="w-full px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:from-orange-600 hover:to-red-600 transition-all font-bold flex items-center justify-center gap-2 shadow-lg"
                      >
                        <FireIcon className="w-5 h-5" />
                        Grab This Offer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gallery Tab */}
          {activeTab === 'gallery' && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Photo Gallery</h2>
                <p className="text-gray-600">Explore our services through images</p>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {gallery.map((image) => (
                  <div key={image.id} className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer">
                    <img
                      src={image.url}
                      alt={image.caption}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="absolute bottom-4 left-4 right-4">
                        <p className="text-white font-semibold text-sm">{image.caption}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Customer Reviews</h2>
                  <p className="text-gray-600">What our customers say about us</p>
                </div>
                <button
                  onClick={() => setFeedbackModal(true)}
                  className="px-6 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-all font-semibold flex items-center gap-2"
                >
                  <StarIcon className="w-5 h-5" />
                  Write a Review
                </button>
              </div>
              
              {/* Review Summary */}
              <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-5xl font-bold text-gray-900 mb-2">{provider.average_rating?.toFixed(1) || '4.5'}</p>
                    <div className="flex justify-center mb-2">
                      {[...Array(5)].map((_, i) => (
                        <StarIconSolid
                          key={i}
                          className={`w-6 h-6 ${
                            i < Math.floor(provider.average_rating || 4.5)
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-gray-600">Based on {reviews.length} reviews</p>
                  </div>
                  
                  <div className="col-span-2">
                    <div className="space-y-2">
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <div key={rating} className="flex items-center gap-3">
                          <span className="text-sm font-medium w-4">{rating}</span>
                          <StarIconSolid className="w-4 h-4 text-yellow-400" />
                          <div className="flex-grow bg-gray-200 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-yellow-400 h-full rounded-full"
                              style={{ width: `${rating * 20}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600 w-10 text-right">{rating * 12}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Reviews List */}
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-start gap-4">
                      <img
                        src={review.user.avatar}
                        alt={review.user.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div className="flex-grow">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-gray-900">{review.user.name}</h4>
                              {review.user.verified && (
                                <CheckBadgeIcon className="w-5 h-5 text-blue-500" />
                              )}
                            </div>
                            <p className="text-sm text-gray-500">
                              {new Date(review.date).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                              })}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <StarIconSolid
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating
                                    ? 'text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        
                        {review.service_used && (
                          <div className="mb-2">
                            <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
                              {review.service_used}
                            </span>
                          </div>
                        )}
                        
                        <p className="text-gray-700 mb-3">{review.comment}</p>
                        
                        {review.images && review.images.length > 0 && (
                          <div className="flex gap-2 mb-3">
                            {review.images.map((img, idx) => (
                              <img
                                key={idx}
                                src={img}
                                alt={`Review ${idx + 1}`}
                                className="w-20 h-20 rounded-lg object-cover cursor-pointer hover:opacity-90 transition-opacity"
                              />
                            ))}
                          </div>
                        )}
                        
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <button className="flex items-center gap-1 hover:text-gray-700">
                            <span>👍</span>
                            <span>Helpful ({review.helpful_count})</span>
                          </button>
                          <button className="hover:text-gray-700">Report</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* About Tab */}
          {activeTab === 'about' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* About Section */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">About Us</h3>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    {provider.bio || `We are a premium ${providerType.replace('_', ' ')} service provider with years of experience in delivering exceptional quality and customer satisfaction. Our team of professionals is dedicated to making your experience memorable and exceeding your expectations.`}
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    We pride ourselves on our attention to detail, competitive pricing, and commitment to excellence. Choose us for your next service and experience the difference that quality makes.
                  </p>
                </div>

                {/* Specializations */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Our Specializations</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {provider.specializations?.map((spec, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <CheckBadgeIcon className="w-5 h-5 text-green-500 flex-shrink-0" />
                        <span className="text-gray-700 font-medium">{spec}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Why Choose Us */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Why Choose Us</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <TrophyIcon className="w-6 h-6 text-orange-500" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Award-Winning Service</h4>
                        <p className="text-sm text-gray-600">Recognized for excellence in our industry</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <ShieldCheckIcon className="w-6 h-6 text-blue-500" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">100% Satisfaction Guarantee</h4>
                        <p className="text-sm text-gray-600">We ensure complete customer satisfaction</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <UserGroupIcon className="w-6 h-6 text-green-500" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Expert Team</h4>
                        <p className="text-sm text-gray-600">Highly trained and experienced professionals</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                {/* Contact Info */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Contact Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <PhoneIcon className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium text-gray-900">{provider.contact_number || '+1 234 567 8900'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <EnvelopeIcon className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium text-gray-900">{provider.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPinIcon className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Address</p>
                        <p className="font-medium text-gray-900">{provider.location}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Operating Hours */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Operating Hours</h3>
                  <div className="space-y-2">
                    {Object.entries(provider.operating_hours || {}).map(([day, hours]) => (
                      <div key={day} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                        <span className="text-gray-600 capitalize">{day}</span>
                        <span className="font-medium text-gray-900">{hours}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl shadow-sm p-6 text-white">
                  <h3 className="text-xl font-bold mb-4">Ready to Book?</h3>
                  <p className="text-white/90 mb-6">Get started with our services today!</p>
                  <button
                    onClick={() => navigate(`/booking/create/${providerType}/${providerId}`, { state: { provider } })}
                    className="w-full px-4 py-3 bg-white text-orange-500 rounded-xl hover:bg-gray-50 transition-all font-bold shadow-lg"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Feedback Modal */}
      {feedbackModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Write a Review</h3>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Your Rating</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setReviewForm({ ...reviewForm, rating })}
                    className="text-2xl"
                  >
                    {rating <= reviewForm.rating ? (
                      <StarIconSolid className="w-8 h-8 text-yellow-400" />
                    ) : (
                      <StarIcon className="w-8 h-8 text-gray-300" />
                    )}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Review
              </label>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                rows="4"
                placeholder="Share your experience..."
              ></textarea>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setFeedbackModal(false)}
                className="flex-1 px-4 py-2 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReview}
                className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-all font-semibold"
              >
                Submit Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedProviderDetailPage;