import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  StarIcon,
  ShoppingCartIcon,
  MapPinIcon,
  PlusIcon,
  MinusIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { searchAPI, foodBookingAPI } from '../../services/api';
import AdvancedFilters from '../../components/common/AdvancedFilters';
import { getUnsplashImage, getCategoryIcon } from '../../utils/imageUtils';

const FoodBrowsePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [providers, setProviders] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  
  const [filters, setFilters] = useState({
    search_query: '',
    location: '',
    cuisine_type: '',
    dietary_restrictions: [],
    price_range: '',
    service_type: '',
    sort_by: 'rating',
    sort_order: 'desc',
    min_rating: '',
    category: '',
    preparation_time: '',
    is_available: true
  });

  useEffect(() => {
    fetchFoodProviders();
  }, [filters]);

  const fetchFoodProviders = async () => {
    try {
      setLoading(true);
      const response = await searchAPI.searchProviders({
        provider_type: 'food_provider',
        ...filters
      });
      
      if (response.success) {
        setProviders(response.data.providers || []);
      }
    } catch (error) {
      console.error('Error fetching food providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewProviderMenu = (providerId) => {
    navigate(`/restaurant/${providerId}/menu`);
  };


  const getProviderBadge = (provider) => {
    const cuisine = provider.roles?.food_provider?.cuisine_type || 'Food';
    return cuisine;
  };

  const getUnsplashFoodImage = (cuisine, businessName) => {
    const cuisineQuery = cuisine || 'restaurant,food';
    const seed = businessName ? businessName.charCodeAt(0) : Math.floor(Math.random() * 1000);
    return `https://source.unsplash.com/600x400/?${cuisineQuery},restaurant&sig=${seed}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${getUnsplashImage('food', 1920, 600, 'restaurant-food')})`
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70"></div>
        </div>
        
        <div className="relative container-custom py-24">
          <div className="text-center text-white">
            <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium mb-6 border border-white/20">
              <span className="text-2xl mr-2">{getCategoryIcon('food_provider')}</span>
              Browse Food & Restaurants
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Discover Delicious
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400">
                Food & Dining
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed opacity-90">
              Order from local restaurants, discover new cuisines, and enjoy fresh meals delivered to your door
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold">{providers.length}+</div>
                <div className="text-sm opacity-80">Restaurants</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">500+</div>
                <div className="text-sm opacity-80">Menu Items</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">4.8</div>
                <div className="text-sm opacity-80">Avg Rating</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-8 -mt-12 relative z-10">
        {/* Advanced Filters */}
        <AdvancedFilters
          onFiltersChange={setFilters}
          initialFilters={filters}
          filterType="food"
          className="mb-8"
        />


        {/* Providers Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {providers.map((provider) => {
              const cuisineType = provider.roles?.food_provider?.cuisine_type?.[0] || 'restaurant';
              const imageUrl = getUnsplashImage('food', 400, 300, cuisineType);
              
              return (
                <div
                  key={provider.id}
                  className="card-enhanced group cursor-pointer"
                  onClick={() => viewProviderMenu(provider.id)}
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={imageUrl}
                      alt={provider.roles?.food_provider?.business_name || provider.name}
                      className="card-image group-hover:scale-105"
                      onError={(e) => {
                        e.target.src = getUnsplashImage('food', 400, 300, 'restaurant');
                      }}
                    />
                    
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
                    
                    {/* Cuisine Badge */}
                    <div className="absolute top-4 left-4">
                      <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-gray-800 shadow-lg border border-white/20">
                        <span className="mr-1.5">{getCategoryIcon(cuisineType)}</span>
                        {cuisineType.charAt(0).toUpperCase() + cuisineType.slice(1)}
                      </span>
                    </div>

                    {/* Rating Badge */}
                    <div className="absolute top-4 right-4">
                      <div className="flex items-center gap-1 px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-full shadow-lg border border-white/20">
                        <StarIcon className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                        <span className="text-xs font-semibold text-gray-800">4.5</span>
                      </div>
                    </div>

                    {/* Delivery Badge */}
                    <div className="absolute bottom-4 right-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-500/90 text-white backdrop-blur-sm shadow-lg">
                        🚚 Delivery Available
                      </span>
                    </div>
                  </div>

                  <div className="card-padding">
                    <div className="mb-3">
                      <h3 className="heading-tertiary text-gray-900 mb-1">
                        {provider.roles?.food_provider?.business_name || provider.name}
                      </h3>
                      <p className="text-small text-gray-600 line-clamp-2">
                        {provider.roles?.food_provider?.description || 'Delicious food awaits! Fresh ingredients, authentic flavors, and exceptional service.'}
                      </p>
                    </div>

                    {/* Cuisine Types */}
                    {provider.roles?.food_provider?.cuisine_type && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {provider.roles.food_provider.cuisine_type.slice(0, 3).map((cuisine, index) => (
                          <span
                            key={index}
                            className="inline-block px-2 py-1 text-xs font-medium bg-orange-100 text-orange-700 rounded-full"
                          >
                            {cuisine}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Delivery Areas */}
                    {provider.roles?.food_provider?.delivery_areas && (
                      <div className="flex items-center gap-2 text-small text-gray-600 mb-4">
                        <MapPinIcon className="w-4 h-4 text-blue-500" />
                        <span className="truncate font-medium">
                          Delivers to: {provider.roles.food_provider.delivery_areas.slice(0, 2).join(', ')}
                          {provider.roles.food_provider.delivery_areas.length > 2 && ` +${provider.roles.food_provider.delivery_areas.length - 2} more`}
                        </span>
                      </div>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        viewProviderMenu(provider.id);
                      }}
                      className="btn-primary w-full font-semibold"
                    >
                      View Menu & Order
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && providers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No food providers found</p>
            <p className="text-gray-400 text-sm mt-2">Try adjusting your filters</p>
          </div>
        )}
      </div>

    </div>
  );
};

export default FoodBrowsePage;
