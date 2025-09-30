import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  MagnifyingGlassIcon,
  MapPinIcon,
  CalendarDaysIcon,
  UserGroupIcon,
  ClockIcon,
  CurrencyDollarIcon,
  StarIcon,
  ArrowRightIcon,
  SparklesIcon,
  GlobeAltIcon,
  BuildingOfficeIcon,
  CameraIcon,
  MusicalNoteIcon
} from '@heroicons/react/24/outline';

const TouristBookingServices = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'tourist') {
      navigate('/signin', { state: { from: '/tourist/booking-services' } });
    }
  }, [user, navigate]);

  const serviceCategories = [
    {
      id: 'food',
      name: 'Food & Dining',
      icon: '🍽️',
      description: 'Restaurants, cafes, food delivery, and culinary experiences',
      color: 'from-orange-500 to-red-500',
      route: '/browse/food',
      features: ['Food Delivery', 'Restaurant Reservations', 'Local Cuisine', 'Dietary Options'],
      popular: ['Pizza Delivery', 'Fine Dining', 'Street Food Tours', 'Cooking Classes']
    },
    {
      id: 'tours',
      name: 'Tours & Experiences',
      icon: '🗺️',
      description: 'Guided tours, cultural experiences, and adventure activities',
      color: 'from-blue-500 to-indigo-500',
      route: '/browse/tours',
      features: ['Professional Guides', 'Cultural Tours', 'Adventure Activities', 'Photography Tours'],
      popular: ['City Walking Tours', 'Mountain Hiking', 'Food Tours', 'Historical Sites']
    },
    {
      id: 'hotels',
      name: 'Hotels & Accommodation',
      icon: '🏨',
      description: 'Hotels, resorts, vacation rentals, and lodging services',
      color: 'from-purple-500 to-pink-500',
      route: '/browse/hotels',
      features: ['Room Booking', 'Resort Packages', 'Vacation Rentals', 'Luxury Suites'],
      popular: ['City Hotels', 'Beach Resorts', 'Mountain Lodges', 'Boutique Hotels']
    },
    {
      id: 'events',
      name: 'Events & Entertainment',
      icon: '🎉',
      description: 'Event planning, entertainment, and special occasion services',
      color: 'from-green-500 to-teal-500',
      route: '/browse/events',
      features: ['Event Planning', 'Entertainment', 'Venue Booking', 'Special Occasions'],
      popular: ['Wedding Planning', 'Corporate Events', 'Birthday Parties', 'Conferences']
    }
  ];

  const quickActions = [
    {
      title: 'Find Nearby Restaurants',
      description: 'Discover local dining options',
      icon: <MapPinIcon className="w-6 h-6" />,
      action: () => navigate('/browse/food'),
      color: 'bg-orange-100 text-orange-600'
    },
    {
      title: 'Book a Tour Today',
      description: 'Explore with local guides',
      icon: <CalendarDaysIcon className="w-6 h-6" />,
      action: () => navigate('/browse/tours'),
      color: 'bg-blue-100 text-blue-600'
    },
    {
      title: 'Find Accommodation',
      description: 'Book your perfect stay',
      icon: <BuildingOfficeIcon className="w-6 h-6" />,
      action: () => navigate('/browse/hotels'),
      color: 'bg-purple-100 text-purple-600'
    },
    {
      title: 'Plan an Event',
      description: 'Create memorable experiences',
      icon: <SparklesIcon className="w-6 h-6" />,
      action: () => navigate('/browse/events'),
      color: 'bg-green-100 text-green-600'
    }
  ];

  const featuredServices = [
    {
      title: 'Premium City Food Tour',
      provider: 'Local Foodie Guides',
      price: '$89',
      rating: 4.9,
      image: '🍜',
      category: 'food',
      duration: '4 hours',
      location: 'Downtown District'
    },
    {
      title: 'Sunset Photography Workshop',
      provider: 'Pro Photo Tours',
      price: '$125',
      rating: 4.8,
      image: '📸',
      category: 'tours',
      duration: '3 hours',
      location: 'Scenic Viewpoints'
    },
    {
      title: 'Luxury Beachfront Resort',
      provider: 'Ocean View Hotels',
      price: '$299',
      rating: 4.7,
      image: '🏖️',
      category: 'hotels',
      duration: 'per night',
      location: 'Coastal Area'
    },
    {
      title: 'Wedding Planning Package',
      provider: 'Dream Events Co.',
      price: '$2,499',
      rating: 4.9,
      image: '💒',
      category: 'events',
      duration: 'full service',
      location: 'Various Venues'
    }
  ];

  const filteredCategories = serviceCategories.filter(category => {
    if (selectedCategory !== 'all' && category.id !== selectedCategory) return false;
    if (searchQuery && !category.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !category.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const filteredFeatured = featuredServices.filter(service => {
    if (selectedCategory !== 'all' && service.category !== selectedCategory) return false;
    if (searchQuery && !service.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Book Amazing Services
            </h1>
            <p className="text-xl md:text-2xl mb-8 opacity-90">
              Discover and book the best local services for your perfect trip
            </p>
            
            {/* Search Bar */}
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="What service are you looking for?"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 text-gray-900 rounded-xl border-0 focus:ring-2 focus:ring-orange-500 text-lg"
                  />
                </div>
                <div className="relative">
                  <MapPinIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Where?"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 text-gray-900 rounded-xl border-0 focus:ring-2 focus:ring-orange-500 text-lg"
                  />
                </div>
                <button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors flex items-center justify-center gap-2">
                  <MagnifyingGlassIcon className="w-5 h-5" />
                  Search Services
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Quick Actions */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={action.action}
                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow text-left group"
              >
                <div className={`w-12 h-12 rounded-lg ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  {action.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{action.title}</h3>
                <p className="text-gray-600 text-sm">{action.description}</p>
                <ArrowRightIcon className="w-5 h-5 text-gray-400 mt-3 group-hover:text-orange-500 transition-colors" />
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-6 py-3 rounded-full font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-orange-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              All Services
            </button>
            {serviceCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-6 py-3 rounded-full font-medium transition-colors flex items-center gap-2 ${
                  selectedCategory === category.id
                    ? 'bg-orange-500 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span>{category.icon}</span>
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Service Categories */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Browse Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredCategories.map((category) => (
              <div
                key={category.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow group cursor-pointer"
                onClick={() => navigate(category.route)}
              >
                <div className={`h-32 bg-gradient-to-r ${category.color} flex items-center justify-center`}>
                  <span className="text-6xl">{category.icon}</span>
                </div>
                <div className="p-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-gray-600 mb-6">{category.description}</p>
                  
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Features:</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {category.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                          {feature}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Popular Options:</h4>
                    <div className="flex flex-wrap gap-2">
                      {category.popular.map((item, index) => (
                        <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(category.route);
                    }}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 px-6 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    Browse {category.name}
                    <ArrowRightIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Services */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Featured Services</h2>
            <button className="text-orange-600 hover:text-orange-700 font-semibold flex items-center gap-2">
              View All
              <ArrowRightIcon className="w-5 h-5" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredFeatured.map((service, index) => (
              <div key={index} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-40 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <span className="text-4xl">{service.image}</span>
                </div>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 text-sm line-clamp-2">{service.title}</h3>
                    <div className="flex items-center gap-1 ml-2">
                      <StarIcon className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm text-gray-600">{service.rating}</span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{service.provider}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <ClockIcon className="w-4 h-4" />
                      <span>{service.duration}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <MapPinIcon className="w-4 h-4" />
                      <span>{service.location}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-orange-600">{service.price}</span>
                    <button 
                      onClick={() => {
                        const categoryRoute = serviceCategories.find(cat => cat.id === service.category)?.route;
                        if (categoryRoute) navigate(categoryRoute);
                      }}
                      className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Why Choose Our Platform?</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserGroupIcon className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">500+</h3>
              <p className="text-gray-600">Verified Providers</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <StarIcon className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">4.8</h3>
              <p className="text-gray-600">Average Rating</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CalendarDaysIcon className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">10K+</h3>
              <p className="text-gray-600">Bookings Completed</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <GlobeAltIcon className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">24/7</h3>
              <p className="text-gray-600">Customer Support</p>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl shadow-xl p-8 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Your Adventure?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of satisfied customers who have booked amazing experiences through our platform
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/browse/tours')}
              className="bg-white text-orange-600 px-8 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
            >
              Browse Tours
            </button>
            <button
              onClick={() => navigate('/browse/food')}
              className="border-2 border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white hover:text-orange-600 transition-colors"
            >
              Find Food
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TouristBookingServices;