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
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [foodItems, setFoodItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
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

  const fetchProviderMenu = async (providerId) => {
    try {
      setLoading(true);
      const response = await searchAPI.getProviderItems(providerId, {
        type: 'food',
        is_active: true
      });
      
      if (response.success) {
        setFoodItems(response.data.items || []);
        setSelectedProvider(providerId);
      }
    } catch (error) {
      console.error('Error fetching menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item, provider) => {
    const cartItem = {
      ...item,
      provider_id: provider.id,
      provider_name: provider.name,
      quantity: 1
    };
    
    // Check if item already in cart
    const existingItemIndex = cart.findIndex(ci => ci.id === item.id);
    if (existingItemIndex >= 0) {
      const newCart = [...cart];
      newCart[existingItemIndex].quantity += 1;
      setCart(newCart);
    } else {
      setCart([...cart, cartItem]);
    }
    setShowCart(true);
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId, delta) => {
    const newCart = cart.map(item => {
      if (item.id === itemId) {
        const newQuantity = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQuantity };
      }
      return item;
    });
    setCart(newCart);
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    try {
      // Group items by provider
      const providerOrders = {};
      cart.forEach(item => {
        if (!providerOrders[item.provider_id]) {
          providerOrders[item.provider_id] = {
            provider_id: item.provider_id,
            items: []
          };
        }
        providerOrders[item.provider_id].items.push({
          item_id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        });
      });

      // Create booking for each provider
      for (const providerId in providerOrders) {
        const order = providerOrders[providerId];
        const serviceType = prompt('Select service type (delivery, pickup, dine_in):', 'delivery');
        
        const bookingData = {
          provider_id: providerId,
          items: order.items,
          service_type: serviceType || 'delivery',
          delivery_address: filters.location || 'Not specified',
          special_requests: ''
        };

        const response = await foodBookingAPI.createBooking(bookingData);
        
        if (response.success) {
          alert(`Order placed successfully! Order ID: ${response.data.booking.booking_number}`);
        }
      }

      setCart([]);
      setShowCart(false);
      navigate('/tourist/dashboard');
    } catch (error) {
      console.error('Checkout error:', error);
      alert(error.message || 'Failed to place order');
    }
  };

  const getProviderBadge = (provider) => {
    const cuisine = provider.roles?.food_provider?.cuisine_type || 'Food';
    return cuisine;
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
                <div className="text-2xl font-bold">{foodItems.length}+</div>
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

        {/* Cart Button */}
        {cart.length > 0 && (
          <button
            onClick={() => setShowCart(!showCart)}
            className="fixed bottom-8 right-8 bg-orange-500 text-white p-4 rounded-full shadow-lg hover:bg-orange-600 z-40"
          >
            <ShoppingCartIcon className="w-6 h-6" />
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
              {cart.length}
            </span>
          </button>
        )}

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
                  onClick={() => fetchProviderMenu(provider.id)}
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
                        fetchProviderMenu(provider.id);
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

      {/* Enhanced Menu Modal */}
      {selectedProvider && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center z-10">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Restaurant Menu</h2>
                <p className="text-gray-600">
                  {providers.find(p => p.id === selectedProvider)?.roles?.food_provider?.business_name || 'Restaurant'}
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedProvider(null);
                  setFoodItems([]);
                }}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <XMarkIcon className="w-6 h-6 text-gray-400" />
              </button>
            </div>

            <div className="overflow-y-auto max-h-[calc(90vh-120px)] custom-scrollbar">
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                </div>
              ) : foodItems.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">🍽️</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No Menu Items Available</h3>
                  <p className="text-gray-600">This restaurant hasn't added their menu yet.</p>
                </div>
              ) : (
                <div className="p-6">
                  {/* Menu Categories */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {foodItems.map((item) => {
                      const itemImageUrl = getUnsplashImage('food', 300, 200, item.category || 'food');
                      
                      return (
                        <div key={item.id} className="card-enhanced group">
                          <div className="flex gap-4">
                            {/* Item Image */}
                            <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden">
                              <img
                                src={itemImageUrl}
                                alt={item.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                onError={(e) => {
                                  e.target.src = getUnsplashImage('food', 300, 200, 'delicious-food');
                                }}
                              />
                            </div>

                            {/* Item Details */}
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start mb-2">
                                <div className="flex-1">
                                  <h3 className="font-semibold text-lg text-gray-900 truncate">{item.name}</h3>
                                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                    {item.description || 'Delicious and freshly prepared with quality ingredients.'}
                                  </p>
                                </div>
                                <div className="text-right ml-4 flex-shrink-0">
                                  <span className="text-xl font-bold text-orange-600">
                                    ${item.price?.toFixed(2) || '12.99'}
                                  </span>
                                </div>
                              </div>
                              
                              {/* Item Tags */}
                              <div className="flex items-center gap-2 mb-3">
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
                              
                              <button
                                onClick={() => {
                                  const provider = providers.find(p => p.id === selectedProvider);
                                  addToCart(item, provider);
                                }}
                                className="btn-primary w-full text-sm font-semibold flex items-center justify-center gap-2"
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
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cart Sidebar */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-end z-50">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold">Your Cart</h2>
              <button
                onClick={() => setShowCart(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {cart.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Your cart is empty</p>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.map((item) => (
                      <div key={item.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold">{item.name}</h3>
                            <p className="text-sm text-gray-600">{item.provider_name}</p>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            ×
                          </button>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                            >
                              −
                            </button>
                            <span className="font-semibold">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                            >
                              +
                            </button>
                          </div>
                          <span className="font-bold text-orange-600">
                            ${(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4 mb-6">
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Total:</span>
                      <span className="text-orange-600">${calculateTotal().toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleCheckout}
                    className="w-full px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-semibold"
                  >
                    Proceed to Checkout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodBrowsePage;
