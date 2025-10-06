import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  FaUtensils, 
  FaCalendarAlt, 
  FaHotel, 
  FaHiking, 
  FaStar, 
  FaMapMarkerAlt, 
  FaPhone, 
  FaEnvelope,
  FaClock,
  FaUsers,
  FaCheck,
  FaTimes,
  FaArrowLeft,
  FaBookmark,
  FaShare,
  FaChevronDown,
  FaChevronUp,
  FaShoppingCart
} from 'react-icons/fa';
import api from '../../services/api';

const ProviderDetailPage = () => {
  const { id } = useParams();
  const [provider, setProvider] = useState(null);
  const [packages, setPackages] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [expandedService, setExpandedService] = useState(null);
  const [activeTab, setActiveTab] = useState('packages');

  useEffect(() => {
    fetchProviderDetails();
    fetchProviderPackages();
    fetchProviderMenu();
  }, [id]);

  const fetchProviderDetails = async () => {
    try {
      const data = await api.getFoodProviderDetails(id);
      setProvider(data.data || data);
    } catch (error) {
      console.error('Error fetching provider details:', error);
    }
  };

  const fetchProviderPackages = async () => {
    try {
      const data = await api.getFoodProviderPackages(id);
      setPackages(data.data || data);
    } catch (error) {
      console.error('Error fetching packages:', error);
    }
  };

  const fetchProviderMenu = async () => {
    try {
      const data = await api.getFoodProviderMenu(id);
      setMenuItems(data.data || data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      setLoading(false);
    }
  };

  const getProviderIcon = (type) => {
    switch (type) {
      case 'Food-Provider':
        return <FaUtensils className="text-orange-500" />;
      case 'Event-Manager':
        return <FaCalendarAlt className="text-purple-500" />;
      case 'Hotel-Manager':
        return <FaHotel className="text-blue-500" />;
      case 'Tour-Guide':
        return <FaHiking className="text-green-500" />;
      default:
        return <FaUtensils className="text-gray-500" />;
    }
  };

  const formatPrice = (price, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  const getBusinessHours = () => {
    if (!provider?.businessHours) return null;
    
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    return days.map((day, index) => {
      const hours = provider.businessHours[day];
      return (
        <div key={day} className="flex justify-between py-2 border-b border-gray-100">
          <span className="font-medium">{dayNames[index]}</span>
          <span className={hours.isOpen ? 'text-green-600' : 'text-red-500'}>
            {hours.isOpen ? `${hours.open} - ${hours.close}` : 'Closed'}
          </span>
        </div>
      );
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Provider Not Found</h2>
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors duration-200"
          >
            <FaArrowLeft />
            Back to Home
          </Link>
        </div>
      </div>

      {/* Provider Header */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Info */}
            <div className="lg:col-span-2">
              <div className="flex items-start gap-4 mb-6">
                <div className="p-4 bg-orange-100 rounded-2xl">
                  <FaUtensils className="text-orange-500 text-2xl" />
                </div>
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{provider.name || provider.restaurant_name}</h1>
                  <p className="text-gray-600 mb-4">{provider.description || provider.about}</p>
                  <div className="flex items-center gap-6 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <FaMapMarkerAlt />
                      <span>{provider.city || provider.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaStar className="text-yellow-400" />
                      <span>{provider.rating || '4.5'} ({provider.review_count || 0} reviews)</span>
                    </div>
                    {provider.is_verified && (
                      <div className="flex items-center gap-1 text-green-600">
                        <FaCheck />
                        <span>Verified</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center gap-2">
                  <FaShoppingCart />
                  Order Now
                </button>
                <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center gap-2">
                  <FaShare />
                  Share
                </button>
              </div>
            </div>

            {/* Contact Info */}
            <div className="bg-gray-50 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <FaPhone className="text-gray-500" />
                  <span className="text-gray-700">{provider.phone || provider.contact_number}</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaEnvelope className="text-gray-500" />
                  <span className="text-gray-700">{provider.email || provider.contact_email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaMapMarkerAlt className="text-gray-500" />
                  <span className="text-gray-700">
                    {provider.city || provider.location}
                  </span>
                </div>
              </div>

              {provider.website && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <a
                    href={provider.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange-600 hover:text-orange-700 font-medium"
                  >
                    Visit Website →
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Services Section */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Menu & Packages</h2>
        
        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-8 max-w-md">
          <button
            onClick={() => setActiveTab('packages')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
              activeTab === 'packages'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Food Packages
          </button>
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
              activeTab === 'menu'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Menu Items
          </button>
        </div>

        {/* Packages Tab */}
        {activeTab === 'packages' && (
          <>
            {packages.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-xl">No packages available at the moment.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {packages.map((pkg) => (
                  <PackageCard 
                    key={pkg._id || pkg.id} 
                    pkg={pkg} 
                    onBook={() => {
                      setSelectedService(pkg);
                      setShowBookingModal(true);
                    }}
                    isExpanded={expandedService === (pkg._id || pkg.id)}
                    onToggleExpand={() => setExpandedService(
                      expandedService === (pkg._id || pkg.id) ? null : (pkg._id || pkg.id)
                    )}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Menu Tab */}
        {activeTab === 'menu' && (
          <>
            {menuItems.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-xl">No menu items available at the moment.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems.map((item) => (
                  <MenuItemCard 
                    key={item._id || item.id} 
                    item={item} 
                    onAddToCart={() => {
                      setSelectedService(item);
                      setShowBookingModal(true);
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Business Hours */}
      {provider.businessHours && (
        <div className="bg-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Business Hours</h2>
            <div className="max-w-md">
              {getBusinessHours()}
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {showBookingModal && selectedService && (
        <BookingModal
          service={selectedService}
          provider={provider}
          onClose={() => {
            setShowBookingModal(false);
            setSelectedService(null);
          }}
        />
      )}
    </div>
  );
};

// Package Card Component
const PackageCard = ({ pkg, onBook, isExpanded, onToggleExpand }) => {
  const formatPrice = (price, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300">
      {/* Package Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={pkg.image_url || pkg.cover_image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=800'}
          alt={pkg.package_name || pkg.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 right-4">
          <div className="bg-black bg-opacity-70 text-white px-3 py-1 rounded-full">
            <span className="text-sm font-semibold">{formatPrice(pkg.price || pkg.total_price)}</span>
          </div>
        </div>
      </div>

      {/* Package Content */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">{pkg.package_name || pkg.name}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{pkg.description}</p>
        
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <FaUsers />
            <span>Up to {pkg.max_people || pkg.capacity || 4} people</span>
          </div>
          <div className="flex items-center gap-1">
            <FaClock />
            <span>{pkg.duration || '2 hours'}</span>
          </div>
        </div>

        {/* Features */}
        {pkg.features && pkg.features.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-2">
              {pkg.features.slice(0, 3).map((feature, index) => (
                <span
                  key={index}
                  className="bg-orange-100 text-orange-700 px-2 py-1 rounded-full text-xs font-medium"
                >
                  {feature}
                </span>
              ))}
              {pkg.features.length > 3 && (
                <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs font-medium">
                  +{pkg.features.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Expandable Details */}
        <div className="mb-4">
          <button
            onClick={onToggleExpand}
            className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium text-sm"
          >
            {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
            {isExpanded ? 'Show Less' : 'Show Details'}
          </button>
          
          {isExpanded && (
            <div className="mt-4 space-y-4">
              {pkg.inclusions && pkg.inclusions.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">What's Included:</h4>
                  <ul className="space-y-1">
                    {pkg.inclusions.map((item, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                        <FaCheck className="text-green-500 text-xs" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onBook}
            className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <FaShoppingCart />
            Book Package - {formatPrice(pkg.price || pkg.total_price)}
          </button>
        </div>
      </div>
    </div>
  );
};

// Menu Item Card Component
const MenuItemCard = ({ item, onAddToCart }) => {
  const formatPrice = (price, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300">
      {/* Menu Item Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={item.image_url || item.cover_image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=800'}
          alt={item.name || item.item_name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 right-4">
          <div className="bg-black bg-opacity-70 text-white px-3 py-1 rounded-full">
            <span className="text-sm font-semibold">{formatPrice(item.price || item.price_per_person)}</span>
          </div>
        </div>
        {item.is_vegetarian && (
          <div className="absolute top-4 left-4">
            <div className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium">
              Veg
            </div>
          </div>
        )}
      </div>

      {/* Menu Item Content */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">{item.name || item.item_name}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{item.description}</p>
        
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <FaClock />
            <span>{item.preparation_time || '15-20 mins'}</span>
          </div>
          {item.category && (
            <div className="flex items-center gap-1">
              <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                {item.category}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onAddToCart}
            className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <FaShoppingCart />
            Add to Cart - {formatPrice(item.price || item.price_per_person)}
          </button>
        </div>
      </div>
    </div>
  );
};

// Service Card Component
const ServiceCard = ({ service, onBook, isExpanded, onToggleExpand }) => {
  const formatPrice = (price, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300">
      {/* Service Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={service.images?.[0]?.url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'}
          alt={service.images?.[0]?.alt || service.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 right-4">
          <div className="bg-black bg-opacity-70 text-white px-3 py-1 rounded-full">
            <span className="text-sm font-semibold">{formatPrice(service.price, service.currency)}</span>
          </div>
        </div>
      </div>

      {/* Service Content */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">{service.name}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{service.description}</p>
        
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <FaClock />
            <span>{service.duration}</span>
          </div>
          <div className="flex items-center gap-1">
            <FaUsers />
            <span>Up to {service.capacity} people</span>
          </div>
          <div className="flex items-center gap-1">
            <FaStar className="text-yellow-400" />
            <span>{service.rating}</span>
          </div>
        </div>

        {/* Features */}
        {service.features && service.features.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-2">
              {service.features.slice(0, 3).map((feature, index) => (
                <span
                  key={index}
                  className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium"
                >
                  {feature}
                </span>
              ))}
              {service.features.length > 3 && (
                <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs font-medium">
                  +{service.features.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Expandable Details */}
        <div className="mb-4">
          <button
            onClick={onToggleExpand}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
            {isExpanded ? 'Show Less' : 'Show Details'}
          </button>
          
          {isExpanded && (
            <div className="mt-4 space-y-4">
              {service.inclusions && service.inclusions.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">What's Included:</h4>
                  <ul className="space-y-1">
                    {service.inclusions.map((item, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                        <FaCheck className="text-green-500 text-xs" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {service.exclusions && service.exclusions.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Not Included:</h4>
                  <ul className="space-y-1">
                    {service.exclusions.map((item, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                        <FaTimes className="text-red-500 text-xs" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onBook}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors duration-200"
          >
            Book Now - {formatPrice(service.price, service.currency)}
          </button>
        </div>
      </div>
    </div>
  );
};

// Booking Modal Component
const BookingModal = ({ service, provider, onClose }) => {
  const [bookingData, setBookingData] = useState({
    serviceDate: '',
    serviceTime: '',
    numberOfPeople: 1,
    specialRequests: '',
    contactInfo: {
      name: '',
      email: '',
      phone: ''
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Handle booking submission
    console.log('Booking data:', bookingData);
    // Here you would typically send the booking data to your API
    alert('Booking submitted successfully!');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Book {service.name}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Date
                </label>
                <input
                  type="date"
                  required
                  value={bookingData.serviceDate}
                  onChange={(e) => setBookingData({...bookingData, serviceDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Time
                </label>
                <input
                  type="time"
                  required
                  value={bookingData.serviceTime}
                  onChange={(e) => setBookingData({...bookingData, serviceTime: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of People
              </label>
              <input
                type="number"
                min="1"
                max={service.capacity}
                required
                value={bookingData.numberOfPeople}
                onChange={(e) => setBookingData({...bookingData, numberOfPeople: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Special Requests
              </label>
              <textarea
                value={bookingData.specialRequests}
                onChange={(e) => setBookingData({...bookingData, specialRequests: e.target.value})}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Any special requirements or requests..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={bookingData.contactInfo.name}
                  onChange={(e) => setBookingData({
                    ...bookingData, 
                    contactInfo: {...bookingData.contactInfo, name: e.target.value}
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={bookingData.contactInfo.email}
                  onChange={(e) => setBookingData({
                    ...bookingData, 
                    contactInfo: {...bookingData.contactInfo, email: e.target.value}
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  required
                  value={bookingData.contactInfo.phone}
                  onChange={(e) => setBookingData({
                    ...bookingData, 
                    contactInfo: {...bookingData.contactInfo, phone: e.target.value}
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-semibold transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors duration-200"
              >
                Confirm Booking
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProviderDetailPage;