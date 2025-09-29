import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Calendar, Hotel, Utensils, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

export const HomePage = () => {
  const { isAuthenticated, user } = useAuth();
  const [featuredProviders, setFeaturedProviders] = useState({
    tourGuides: [],
    events: [],
    hotels: [],
    foodProviders: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedProviders();
  }, []);

  const fetchFeaturedProviders = async () => {
    try {
      setLoading(true);
      const [tourGuides, events, hotels, foodProviders] = await Promise.allSettled([
        apiClient.get('/api/v1/search/tour-guides?limit=5&featured=true'),
        apiClient.get('/api/v1/search/events?limit=5&featured=true'),
        apiClient.get('/api/v1/search/hotels?limit=5&featured=true'),
        apiClient.get('/api/v1/search/food-providers?limit=5&featured=true'),
      ]);

      setFeaturedProviders({
        tourGuides: tourGuides.status === 'fulfilled' ? tourGuides.value.data.data || [] : [],
        events: events.status === 'fulfilled' ? events.value.data.data || [] : [],
        hotels: hotels.status === 'fulfilled' ? hotels.value.data.data || [] : [],
        foodProviders: foodProviders.status === 'fulfilled' ? foodProviders.value.data.data || [] : [],
      });
    } catch (error) {
      console.error('Error fetching featured providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const ProviderCard = ({ provider, type, icon: Icon }) => (
    <Card hover className="h-full">
      <div className="flex flex-col h-full">
        {provider.image_url && (
          <img
            src={provider.image_url}
            alt={provider.title || provider.name}
            className="w-full h-48 object-cover rounded-t-lg"
          />
        )}
        <div className="p-4 flex-1 flex flex-col">
          <div className="flex items-center mb-2">
            <Icon className="h-5 w-5 text-primary-600 mr-2" />
            <h3 className="font-semibold text-gray-900 truncate">
              {provider.title || provider.name}
            </h3>
          </div>
          
          {provider.location && (
            <div className="flex items-center text-sm text-gray-600 mb-2">
              <MapPin className="h-4 w-4 mr-1" />
              {provider.location}
            </div>
          )}
          
          {provider.rating && (
            <div className="flex items-center mb-2">
              <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
              <span className="text-sm font-medium">{provider.rating}</span>
              <span className="text-sm text-gray-500 ml-1">
                ({provider.review_count || 0} reviews)
              </span>
            </div>
          )}
          
          <p className="text-sm text-gray-600 mb-4 flex-1">
            {provider.description || provider.bio}
          </p>
          
          <div className="flex items-center justify-between">
            {provider.price && (
              <span className="font-semibold text-primary-600">
                ${provider.price}
                {type === 'hotels' && '/night'}
                {type === 'tourGuides' && '/hour'}
              </span>
            )}
            <Link to={`/provider/${provider._id}`}>
              <Button size="sm">View Details</Button>
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );

  const FeaturedSection = ({ title, providers, type, icon }) => (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        <Link to={`/search?type=${type}`}>
          <Button variant="outline">View All</Button>
        </Link>
      </div>
      
      {providers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {providers.map((provider) => (
            <ProviderCard
              key={provider._id}
              provider={provider}
              type={type}
              icon={icon}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          No featured {title.toLowerCase()} available at the moment.
        </div>
      )}
    </section>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Discover Amazing Experiences
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
              Find the best tour guides, events, hotels, and dining experiences all in one place
            </p>
            
            {!isAuthenticated ? (
              <div className="space-x-4">
                <Link to="/signup">
                  <Button size="lg" variant="secondary">
                    Get Started
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-primary-600">
                    Sign In
                  </Button>
                </Link>
              </div>
            ) : (
              <Link to="/search">
                <Button size="lg" variant="secondary">
                  Start Exploring
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isAuthenticated && user && (
          <div className="mb-12">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Welcome back, {user.name}!
              </h2>
              <p className="text-gray-600 mb-4">
                Ready to discover your next adventure?
              </p>
              <div className="flex space-x-4">
                <Link to="/search">
                  <Button>Search Providers</Button>
                </Link>
                <Link to="/bookings">
                  <Button variant="outline">My Bookings</Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Featured Sections */}
        <FeaturedSection
          title="Top Tour Guides"
          providers={featuredProviders.tourGuides}
          type="tour-guides"
          icon={Users}
        />

        <FeaturedSection
          title="Featured Events"
          providers={featuredProviders.events}
          type="events"
          icon={Calendar}
        />

        <FeaturedSection
          title="Popular Hotels"
          providers={featuredProviders.hotels}
          type="hotels"
          icon={Hotel}
        />

        <FeaturedSection
          title="Best Food Providers"
          providers={featuredProviders.foodProviders}
          type="food-providers"
          icon={Utensils}
        />

        {/* CTA Section */}
        {!isAuthenticated && (
          <section className="bg-primary-50 rounded-lg p-8 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Ready to Start Your Journey?
            </h2>
            <p className="text-lg text-gray-600 mb-6">
              Join thousands of travelers who trust Tourvana for their adventures
            </p>
            <Link to="/signup">
              <Button size="lg">Create Your Account</Button>
            </Link>
          </section>
        )}
      </div>
    </div>
  );
};