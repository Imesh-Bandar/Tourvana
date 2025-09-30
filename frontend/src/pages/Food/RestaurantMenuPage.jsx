import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  StarIcon,
  MapPinIcon,
  ClockIcon,
  PhoneIcon,
  PlusIcon,
  ShoppingCartIcon,
  HeartIcon,
  ShareIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { searchAPI } from '../../services/api';
import { getUnsplashImage, getCategoryIcon } from '../../utils/imageUtils';

const RestaurantMenuPage = () => {
  const { providerId } = useParams();
  const navigate = useNavigate();
  
  const [provider, setProvider] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [cart, setCart] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchProviderDetails();
    fetchMenuItems();
  }, [providerId]);

  const fetchProviderDetails = async () => {
    try {
      const response = await searchAPI.getProviderProfile(providerId);
      if (response.success) {
        setProvider(response.data.provider);
      }
    } catch (error) {
      console.error('Error fetching provider details:', error);
    }
  };

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const response = await searchAPI.getProviderItems(providerId, {
        type: 'food',
        is_active: true
      });
      
      if (response.success) {
        setMenuItems(response.data.items || []);
      }
    } catch (error) {
      console.error('Error fetching menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      setCart(cart.map(cartItem => 
        cartItem.id === item.id 
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1, provider_id: providerId }]);
    }
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const categories = [...new Set(menuItems.map(item => item.category))].filter(Boolean);

  const filteredItems = selectedCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category === selectedCategory);

  if (loading && !provider) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const restaurantImage = getUnsplashImage('food', 1920, 400, 
    provider?.roles?.food_provider?.cuisine_type?.[0] || 'restaurant'
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Restaurant Info */}
      <div className="relative">
        {/* Hero Image */}
        <div className="h-80 relative overflow-hidden">
          <img
            src={restaurantImage}
            alt={provider?.roles?.food_provider?.business_name || 'Restaurant'}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
          
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="absolute top-6 left-6 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors"
          >
            <ArrowLeftIcon className="w-6 h-6 text-gray-800" />
          </button>

          {/* Action Buttons */}
          <div className="absolute top-6 right-6 flex gap-3">
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className="p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors"
            >
              {isFavorite ? (
                <HeartSolidIcon className="w-6 h-6 text-red-500" />
              ) : (
                <HeartIcon className="w-6 h-6 text-gray-800" />
              )}
            </button>
            <button className="p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors">
              <ShareIcon className="w-6 h-6 text-gray-800" />
            </button>
          </div>

          {/* Restaurant Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-4xl font-bold mb-2">
                {provider?.roles?.food_provider?.business_name || provider?.name || 'Restaurant'}
              </h1>
              <p className="text-lg opacity-90 mb-4">
                {provider?.roles?.food_provider?.description || 'Delicious food and great service'}
              </p>
              
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <StarIcon className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <span className="font-semibold">4.5</span>
                  <span className="opacity-75">(234 reviews)</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <ClockIcon className="w-5 h-5" />
                  <span>25-35 min delivery</span>
                </div>
                
                {provider?.roles?.food_provider?.delivery_areas && (
                  <div className="flex items-center gap-2">
                    <MapPinIcon className="w-5 h-5" />
                    <span>Delivers to {provider.roles.food_provider.delivery_areas.slice(0, 2).join(', ')}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Cuisine Tags */}
        {provider?.roles?.food_provider?.cuisine_type && (
          <div className="bg-white border-b px-6 py-4">
            <div className="max-w-4xl mx-auto">
              <div className="flex flex-wrap gap-2">
                {provider.roles.food_provider.cuisine_type.map((cuisine, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1.5 bg-orange-100 text-orange-700 text-sm font-medium rounded-full"
                  >
                    <span className="mr-1">{getCategoryIcon(cuisine.toLowerCase())}</span>
                    {cuisine}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Category Filter */}
        {categories.length > 0 && (
          <div className="mb-8">
            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-orange-500 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                All Items ({menuItems.length})
              </button>
              {categories.map((category) => {
                const count = menuItems.filter(item => item.category === category).length;
                return (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === category
                        ? 'bg-orange-500 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Menu Items */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Menu Items Available</h3>
            <p className="text-gray-600">This restaurant hasn't added their menu yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => {
              const itemImage = getUnsplashImage('food', 300, 200, item.category || 'food');
              
              return (
                <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                  <div className="flex">
                    {/* Item Image */}
                    <div className="w-32 h-32 flex-shrink-0">
                      <img
                        src={itemImage}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = getUnsplashImage('food', 300, 200, 'delicious-food');
                        }}
                      />
                    </div>

                    {/* Item Details */}
                    <div className="flex-1 p-6">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-gray-900 mb-1">{item.name}</h3>
                          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                            {item.description || 'Delicious and freshly prepared with quality ingredients.'}
                          </p>
                        </div>
                        <div className="text-right ml-6">
                          <div className="text-2xl font-bold text-orange-600">
                            ${item.price?.toFixed(2) || '12.99'}
                          </div>
                        </div>
                      </div>

                      {/* Item Tags */}
                      <div className="flex items-center gap-2 mb-4">
                        {item.category && (
                          <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">
                            {item.category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </span>
                        )}
                        {item.dietary_info?.slice(0, 2).map((diet, index) => (
                          <span key={index} className="inline-block px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                            {diet.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </span>
                        ))}
                        {item.preparation_time && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                            <ClockIcon className="w-3 h-3" />
                            {item.preparation_time}min
                          </span>
                        )}
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        onClick={() => addToCart(item)}
                        className="inline-flex items-center gap-2 px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-semibold"
                      >
                        <PlusIcon className="w-4 h-4" />
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Cart Button */}
      {cart.length > 0 && (
        <div className="fixed bottom-6 right-6 z-50">
          <button
            onClick={() => navigate('/cart', { state: { cart, provider } })}
            className="flex items-center gap-3 px-6 py-4 bg-orange-500 text-white rounded-full shadow-lg hover:bg-orange-600 transition-colors font-semibold"
          >
            <ShoppingCartIcon className="w-6 h-6" />
            <span>View Cart ({getCartItemCount()})</span>
            <span className="ml-2 px-2 py-1 bg-white/20 rounded-full text-sm">
              ${getCartTotal().toFixed(2)}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

export default RestaurantMenuPage;