import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Hotel, MapPin, Users, Star, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import SearchBar from '@/components/ui/SearchBar';
import DateRangePicker from '@/components/ui/DateRangePicker';
import Badge from '@/components/ui/Badge';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Event } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';

interface TopProvider {
  _id: string;
  name: string;
  type: string;
  rating: number;
  image?: string;
  description?: string;
  location?: string;
}

const Home: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [topEvents, setTopEvents] = useState<Event[]>([]);
  const [topProviders, setTopProviders] = useState<TopProvider[]>([]);
  const [, setLoading] = useState(false);

  useEffect(() => {
    loadTopContent();
  }, []);

  const loadTopContent = async () => {
    try {
      setLoading(true);
      
      // Load top events
      const eventsResponse = await api.get('/api/v1/events?limit=6&sort=rating_desc');
      setTopEvents(eventsResponse.data.data || []);

      // Load top providers (mock data for now)
      setTopProviders([
        {
          _id: '1',
          name: 'Grand Hotel Colombo',
          type: 'hotel',
          rating: 4.8,
          description: 'Luxury hotel in the heart of Colombo',
          location: 'Colombo',
        },
        {
          _id: '2',
          name: 'Adventure Tours Lanka',
          type: 'tour_guide',
          rating: 4.9,
          description: 'Professional tour guides for all Sri Lankan destinations',
          location: 'Kandy',
        },
        {
          _id: '3',
          name: 'Spice Garden Restaurant',
          type: 'food_provider',
          rating: 4.7,
          description: 'Authentic Sri Lankan cuisine',
          location: 'Galle',
        },
      ]);
    } catch (error) {
      console.error('Failed to load content:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    const searchParams = new URLSearchParams();
    if (searchQuery) searchParams.set('location', searchQuery);
    if (startDate) searchParams.set('from', startDate);
    if (endDate) searchParams.set('to', endDate);
    
    navigate(`/search?${searchParams.toString()}`);
  };

  const renderProviderCard = (provider: TopProvider) => (
    <Card key={provider._id} className="hover:shadow-lg transition-shadow cursor-pointer">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-1">{provider.name}</h3>
            <p className="text-gray-600 text-sm mb-2">{provider.description}</p>
            {provider.location && (
              <div className="flex items-center text-gray-500 text-sm mb-2">
                <MapPin className="h-4 w-4 mr-1" />
                {provider.location}
              </div>
            )}
            <div className="flex items-center">
              <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
              <span className="text-sm font-medium">{provider.rating}</span>
            </div>
          </div>
          <Badge variant="info" className="capitalize">
            {provider.type.replace('_', ' ')}
          </Badge>
        </div>
        <Button variant="outline" size="sm" className="w-full">
          View Details
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );

  const renderEventCard = (event: Event) => (
    <Card key={event._id} className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="mb-4">
          {event.image_url && (
            <img
              src={event.image_url}
              alt={event.title}
              className="w-full h-48 object-cover rounded-lg mb-4"
            />
          )}
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold text-lg">{event.title}</h3>
            {event.is_featured && <Badge variant="warning">Featured</Badge>}
          </div>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{event.description}</p>
          
          <div className="space-y-2 text-sm text-gray-500">
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2" />
              {formatDate(event.event_date)} at {event.start_time}
            </div>
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-2" />
              {event.registered_count}/{event.capacity} registered
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-primary-600">
            {formatCurrency(event.price)}
          </span>
          <Button size="sm">
            Book Now
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Discover Sri Lanka
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 max-w-3xl mx-auto">
              Find the best tours, hotels, events, and local experiences in beautiful Sri Lanka
            </p>
          </div>

          {/* Search Section */}
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <SearchBar
                placeholder="Where do you want to go?"
                onSearch={setSearchQuery}
                className="md:col-span-1"
              />
              <DateRangePicker
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
                className="md:col-span-2"
              />
            </div>
            <Button
              onClick={handleSearch}
              className="w-full md:w-auto"
              size="lg"
            >
              Search Adventures
            </Button>
          </div>
        </div>
      </section>

      {/* Welcome Message for Authenticated Users */}
      {user && (
        <section className="bg-white py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-primary-50 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Welcome back, {user.name}!
              </h2>
              <p className="text-gray-600 mb-4">
                Ready for your next adventure? Explore what's new in Sri Lanka.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button onClick={() => navigate('/search')}>
                  Explore Now
                </Button>
                <Button variant="outline" onClick={() => navigate('/my-bookings')}>
                  My Bookings
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Events */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Featured Events
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Don't miss out on these amazing events happening across Sri Lanka
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {topEvents.slice(0, 6).map(renderEventCard)}
          </div>

          <div className="text-center">
            <Link to="/search?type=events">
              <Button variant="outline" size="lg">
                View All Events
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Top Providers */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Top-Rated Providers
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover the best hotels, tour guides, and restaurants recommended by travelers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {topProviders.map(renderProviderCard)}
          </div>

          <div className="text-center">
            <Link to="/search">
              <Button variant="outline" size="lg">
                Explore All Providers
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Explore by Category
            </h2>
            <p className="text-gray-600">
              What kind of experience are you looking for?
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link to="/search?provider=tour_guide" className="group">
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <Users className="h-12 w-12 text-primary-600 mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">Tour Guides</h3>
                  <p className="text-gray-600 text-sm">
                    Expert local guides for unforgettable experiences
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/search?provider=hotel_manager" className="group">
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <Hotel className="h-12 w-12 text-primary-600 mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">Hotels</h3>
                  <p className="text-gray-600 text-sm">
                    Comfortable stays from budget to luxury
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/search?type=events" className="group">
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <Calendar className="h-12 w-12 text-primary-600 mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">Events</h3>
                  <p className="text-gray-600 text-sm">
                    Cultural shows, festivals, and activities
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/search?provider=food_provider" className="group">
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <MapPin className="h-12 w-12 text-primary-600 mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">Restaurants</h3>
                  <p className="text-gray-600 text-sm">
                    Authentic local cuisine and fine dining
                  </p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-16 bg-primary-600">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Start Your Journey?
            </h2>
            <p className="text-primary-100 text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of travelers who have discovered amazing experiences in Sri Lanka
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                variant="secondary"
                onClick={() => navigate('/register')}
              >
                Sign Up Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-white border-white hover:bg-white hover:text-primary-600"
                onClick={() => navigate('/search')}
              >
                Browse Without Account
              </Button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;