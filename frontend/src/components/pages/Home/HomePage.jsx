import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FaUtensils, 
  FaCalendarAlt, 
  FaHotel, 
  FaHiking, 
  FaStar, 
  FaMapMarkerAlt, 
  FaPhone, 
  FaEnvelope,
  FaSearch,
  FaFilter,
  FaPlay,
  FaChevronRight,
  FaEye,
  FaBookmark
} from 'react-icons/fa';

const HomePage = () => {
  const [providers, setProviders] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');

  useEffect(() => {
    fetchProviders();
    fetchServices();
  }, []);

  const fetchProviders = async () => {
    try {
      const response = await fetch('http://localhost:8085/api/providers');
      const data = await response.json();
      setProviders(data);
    } catch (error) {
      console.error('Error fetching providers:', error);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await fetch('http://localhost:8085/api/services');
      const data = await response.json();
      setServices(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching services:', error);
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

  const getProviderServices = (providerId) => {
    return services.filter(service => service.providerId?._id === providerId);
  };

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || provider.providerType === selectedType;
    const matchesLocation = selectedLocation === 'all' || 
                           provider.location?.city?.toLowerCase().includes(selectedLocation.toLowerCase());
    
    return matchesSearch && matchesType && matchesLocation;
  });

  const providerTypes = [
    { type: 'all', label: 'All Providers', icon: FaSearch },
    { type: 'Food-Provider', label: 'Food & Dining', icon: FaUtensils },
    { type: 'Event-Manager', label: 'Events & Parties', icon: FaCalendarAlt },
    { type: 'Hotel-Manager', label: 'Hotels & Stays', icon: FaHotel },
    { type: 'Tour-Guide', label: 'Tours & Adventures', icon: FaHiking }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section with Video Background */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Video Background */}
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            muted
            loop
            className="w-full h-full object-cover"
          >
            <source src="https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0fd273d2c6d9a064f3ae35579b2bbdf&profile_id=165&oauth2_token_id=57447761" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Discover Amazing
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              Travel Experiences
            </span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-200">
            Book food, events, hotels, and tours from verified local providers
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search providers, services, or locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-full text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-semibold transition-colors duration-200 flex items-center justify-center">
                <FaSearch className="mr-2" />
                Search
              </button>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
          <div className="animate-bounce">
            <FaChevronRight className="text-white text-2xl rotate-90" />
          </div>
        </div>
      </section>

      {/* Provider Types Filter */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-900">
            Choose Your Experience
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {providerTypes.map((type) => (
              <button
                key={type.type}
                onClick={() => setSelectedType(type.type)}
                className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                  selectedType === type.type
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-600'
                }`}
              >
                <type.icon className="text-3xl mx-auto mb-3" />
                <p className="font-semibold text-sm">{type.label}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Providers Grid */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">
              Featured Providers
            </h2>
            <div className="flex gap-4">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Locations</option>
                <option value="new york">New York</option>
                <option value="san francisco">San Francisco</option>
                <option value="los angeles">Los Angeles</option>
                <option value="miami">Miami</option>
                <option value="denver">Denver</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProviders.map((provider) => (
              <ProviderCard 
                key={provider._id} 
                provider={provider} 
                services={getProviderServices(provider._id)}
              />
            ))}
          </div>

          {filteredProviders.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-xl">No providers found matching your criteria.</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center text-white px-4">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of travelers who trust Tourvana for their booking needs
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/signup"
              className="bg-white text-blue-600 px-8 py-4 rounded-full font-semibold hover:bg-gray-100 transition-colors duration-200"
            >
              Get Started Today
            </Link>
            <Link
              to="/about"
              className="border-2 border-white text-white px-8 py-4 rounded-full font-semibold hover:bg-white hover:text-blue-600 transition-colors duration-200"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

// Provider Card Component
const ProviderCard = ({ provider, services }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image */}
      <div className="relative h-64 overflow-hidden">
        <img
          src={provider.images?.[0]?.url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'}
          alt={provider.images?.[0]?.alt || provider.name}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
        />
        <div className="absolute top-4 left-4">
          <div className="bg-white bg-opacity-90 px-3 py-1 rounded-full flex items-center gap-2">
            {getProviderIcon(provider.providerType)}
            <span className="text-sm font-semibold text-gray-700">
              {provider.providerType.replace('-', ' ')}
            </span>
          </div>
        </div>
        <div className="absolute top-4 right-4">
          <button className="bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100 transition-all duration-200">
            <FaBookmark className="text-gray-600" />
          </button>
        </div>
        <div className="absolute bottom-4 right-4">
          <div className="bg-black bg-opacity-70 text-white px-3 py-1 rounded-full flex items-center gap-1">
            <FaStar className="text-yellow-400" />
            <span className="text-sm font-semibold">{provider.rating}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">{provider.name}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{provider.description}</p>
        
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <FaMapMarkerAlt />
            <span>{provider.location?.city}, {provider.location?.state}</span>
          </div>
          <div className="flex items-center gap-1">
            <FaStar className="text-yellow-400" />
            <span>{provider.reviewCount} reviews</span>
          </div>
        </div>

        {/* Services Preview */}
        {services.length > 0 && (
          <div className="mb-4">
            <p className="text-sm font-semibold text-gray-700 mb-2">Available Services:</p>
            <div className="flex flex-wrap gap-2">
              {services.slice(0, 3).map((service, index) => (
                <span
                  key={index}
                  className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium"
                >
                  {service.name}
                </span>
              ))}
              {services.length > 3 && (
                <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs font-medium">
                  +{services.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Link
            to={`/provider/${provider._id}`}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <FaEye />
            View Details
          </Link>
          <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2">
            <FaBookmark />
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
};

// Helper function for provider icon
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

export default HomePage;