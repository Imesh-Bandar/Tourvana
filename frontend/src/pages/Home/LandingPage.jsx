import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  BuildingStorefrontIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  BuildingOfficeIcon,
  StarIcon,
  MapPinIcon,
  ClockIcon,
  ShieldCheckIcon,
  HeartIcon,
  CameraIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import SearchBar from '../../components/Search/SearchBar';
import ProviderCard from '../../components/Cards/ProviderCard';
import { useAPI } from '../../hooks/useAPI';

const LandingPage = () => {
  const navigate = useNavigate();
  const {
    // Use API hook for all backend calls
    getProvidersByCategory,
    searchProviders
  } = useAPI();
  
  const [featuredProviders, setFeaturedProviders] = useState({
    food_provider: [],
    tour_guide: [],
    event_manager: [],
    hotel_manager: []
  });
  const [stats, setStats] = useState({
    totalProviders: 0,
    totalReviews: 0,
    averageRating: 0,
    citiesCovered: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const categories = [
    {
      key: 'food_provider',
      name: 'Food & Dining',
      icon: BuildingStorefrontIcon,
      description: 'Discover authentic local cuisine and dining experiences',
      color: 'bg-gradient-to-br from-orange-400 to-red-500',
      features: ['Local Restaurants', 'Street Food', 'Fine Dining', 'Food Tours']
    },
    {
      key: 'tour_guide',
      name: 'Tours & Guides',
      icon: UserGroupIcon,
      description: 'Expert local guides for unforgettable adventures',
      color: 'bg-gradient-to-br from-blue-400 to-indigo-500',
      features: ['City Tours', 'Adventure Tours', 'Cultural Experiences', 'Private Guides']
    },
    {
      key: 'event_manager',
      name: 'Events & Entertainment',
      icon: CalendarDaysIcon,
      description: 'Professional event planning and entertainment',
      color: 'bg-gradient-to-br from-green-400 to-emerald-500',
      features: ['Wedding Planning', 'Corporate Events', 'Festivals', 'Live Shows']
    },
    {
      key: 'hotel_manager',
      name: 'Hotels & Stays',
      icon: BuildingOfficeIcon,
      description: 'Comfortable accommodations for every budget',
      color: 'bg-gradient-to-br from-purple-400 to-pink-500',
      features: ['Luxury Hotels', 'Budget Stays', 'Boutique Hotels', 'Vacation Rentals']
    }
  ];

  const features = [
    {
      icon: ShieldCheckIcon,
      title: 'Verified Providers',
      description: 'All our service providers are thoroughly vetted and verified for quality and safety.'
    },
    {
      icon: StarIcon,
      title: 'Top Rated',
      description: 'Browse through highly rated providers with authentic reviews from real customers.'
    },
    {
      icon: MapPinIcon,
      title: 'Local Experts',
      description: 'Connect with local experts who know their destinations inside and out.'
    },
    {
      icon: ClockIcon,
      title: '24/7 Support',
      description: 'Get help anytime with our round-the-clock customer support team.'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      location: 'New York, USA',
      rating: 5,
      comment: 'Found the most amazing local tour guide through Tourvana. The experience was absolutely unforgettable!',
      avatar: '/api/placeholder/100/100'
    },
    {
      name: 'Marco Rodriguez',
      location: 'Barcelona, Spain',
      rating: 5,
      comment: 'The food recommendations were spot on. Discovered hidden gems I would never have found on my own.',
      avatar: '/api/placeholder/100/100'
    },
    {
      name: 'Priya Patel',
      location: 'Mumbai, India',
      rating: 5,
      comment: 'Booked a wedding planner through the platform. Everything was perfect and stress-free!',
      avatar: '/api/placeholder/100/100'
    }
  ];

  // Fetch featured providers and stats - now uses API hook
  useEffect(() => {
    const fetchData = async () => {
      try {
        setError(null);
        
        // Fetch featured providers for each category using API hook
        const providerPromises = categories.map(async (category) => {
          try {
            // Use the getProvidersByCategory function from API hook
            const providers = await getProvidersByCategory(category.key, { 
              featured: 'true', 
              limit: 3 
            });
            
            return {
              category: category.key,
              providers: providers || []
            };
          } catch (error) {
            console.error(`Error fetching ${category.key} providers:`, error);
            return {
              category: category.key,
              providers: []
            };
          }
        });

        const providerResults = await Promise.all(providerPromises);
        const featuredData = {};
        
        providerResults.forEach(result => {
          featuredData[result.category] = result.providers;
        });
        
        setFeaturedProviders(featuredData);

        // Calculate mock stats (in a real app, these would come from an API)
        const totalProviders = Object.values(featuredData).reduce((sum, providers) => sum + providers.length, 0);
        setStats({
          totalProviders: totalProviders * 10, // Mock multiplier
          totalReviews: totalProviders * 50,
          averageRating: 4.7,
          citiesCovered: 25
        });

      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to load featured providers. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [getProvidersByCategory]);

  const handleSearch = (filters) => {
    // Navigate to home page with search results
    const searchParams = new URLSearchParams(filters);
    navigate(`/home?${searchParams.toString()}`);
  };

  const handleCategoryClick = (categoryKey) => {
    navigate(`/home?provider_type=${categoryKey}`);
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <StarIconSolid
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="absolute inset-0 bg-[url('/api/placeholder/1920/1080')] bg-cover bg-center opacity-10"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Your Perfect Trip
              <span className="block text-yellow-300">Starts Here</span>
            </h1>
            <p className="text-xl md:text-2xl mb-12 max-w-3xl mx-auto leading-relaxed">
              Discover authentic experiences with verified local providers. From delicious food to expert guides, we connect you with the best your destination has to offer.
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto mb-16">
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold mb-2">
                  {stats.totalProviders}+
                </div>
                <div className="text-sm md:text-base opacity-90">
                  Verified Providers
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold mb-2">
                  {stats.totalReviews}+
                </div>
                <div className="text-sm md:text-base opacity-90">
                  Happy Customers
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold mb-2">
                  {stats.averageRating}★
                </div>
                <div className="text-sm md:text-base opacity-90">
                  Average Rating
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold mb-2">
                  {stats.citiesCovered}+
                </div>
                <div className="text-sm md:text-base opacity-90">
                  Cities Covered
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <button
              onClick={() => document.getElementById('search-section').scrollIntoView({ behavior: 'smooth' })}
              className="bg-white text-orange-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-gray-100 transition-colors shadow-lg"
            >
              Start Exploring
            </button>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section id="search-section" className="-mt-16 relative z-10 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex">
                <div className="text-red-600 text-sm">
                  {error}
                </div>
                <button
                  onClick={() => setError(null)}
                  className="ml-auto text-red-600 hover:text-red-800"
                >
                  ×
                </button>
              </div>
            </div>
          )}
          
          <SearchBar onSearch={handleSearch} />
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Explore by Category
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Whatever you're looking for, we have the perfect local provider to make your experience unforgettable
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <div
                  key={category.key}
                  onClick={() => handleCategoryClick(category.key)}
                  className="group cursor-pointer bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
                >
                  <div className="p-8">
                    <div className="flex items-start space-x-6">
                      <div className={`${category.color} w-16 h-16 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">
                          {category.name}
                        </h3>
                        <p className="text-gray-600 mb-4">
                          {category.description}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {category.features.map((feature, idx) => (
                            <div key={idx} className="text-sm text-gray-500 flex items-center">
                              <div className="w-1.5 h-1.5 bg-orange-400 rounded-full mr-2"></div>
                              {feature}
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 text-orange-600 font-medium group-hover:text-orange-700">
                          Explore {category.name} →
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Providers */}
      {Object.values(featuredProviders).some(providers => providers.length > 0) && (
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Featured Providers
              </h2>
              <p className="text-xl text-gray-600">
                Top-rated and verified service providers chosen by our community
              </p>
            </div>

            {categories.map((category) => {
              const categoryProviders = featuredProviders[category.key];
              if (!categoryProviders || categoryProviders.length === 0) return null;

              return (
                <div key={category.key} className="mb-16">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-bold text-gray-900">
                      {category.name}
                    </h3>
                    <button
                      onClick={() => handleCategoryClick(category.key)}
                      className="text-orange-600 hover:text-orange-700 font-medium text-lg"
                    >
                      View All →
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {categoryProviders.slice(0, 3).map((provider) => (
                      <ProviderCard
                        key={provider.id}
                        provider={provider}
                        onClick={() => navigate(`/provider/${provider.id}`)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Tourvana?
            </h2>
            <p className="text-xl text-gray-600">
              We make it easy to find and book amazing experiences
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center">
                  <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-orange-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What Our Travelers Say
            </h2>
            <p className="text-xl text-gray-600">
              Real experiences from real travelers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center mb-4">
                  {renderStars(testimonial.rating)}
                </div>
                <p className="text-gray-700 mb-6 italic">
                  "{testimonial.comment}"
                </p>
                <div className="flex items-center">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full mr-4"
                    onError={(e) => {
                      e.target.src = '/api/placeholder/100/100';
                    }}
                  />
                  <div>
                    <div className="font-semibold text-gray-900">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-gray-600">
                      {testimonial.location}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-orange-500 to-pink-500 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready for Your Next Adventure?
          </h2>
          <p className="text-xl mb-8">
            Join thousands of travelers who have discovered amazing experiences through Tourvana
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => document.getElementById('search-section').scrollIntoView({ behavior: 'smooth' })}
              className="bg-white text-orange-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Start Searching
            </button>
            <Link
              to="/register"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-orange-600 transition-colors"
            >
              Sign Up Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;