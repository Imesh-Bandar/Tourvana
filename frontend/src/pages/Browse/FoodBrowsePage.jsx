import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  StarIcon,
  ShoppingCartIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';
import { searchAPI, foodBookingAPI } from '../../services/api';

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
    cuisine: '',
    dietary: '',
    price_range: '',
    service_type: 'all',
    sort_by: 'rating',
    min_rating: ''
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

  const getUnsplashFoodImage = (cuisine, businessName) => {
    const cuisineQuery = cuisine || 'restaurant,food';
    const seed = businessName ? businessName.charCodeAt(0) : Math.floor(Math.random() * 1000);
    return `https://source.unsplash.com/600x400/?${cuisineQuery},restaurant&sig=${seed}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white py-16 overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-4xl">🍔</span>
            </div>
            <div>
              <h1 className="text-5xl font-bold mb-2 drop-shadow-lg">Browse Food & Restaurants</h1>
              <p className="text-xl opacity-95">
                Discover delicious meals and order from local restaurants
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {/* Search */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search food or restaurant..."
                value={filters.search_query}
                onChange={(e) => setFilters({...filters, search_query: e.target.value})}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Location */}
            <div className="relative">
              <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Enter location..."
                value={filters.location}
                onChange={(e) => setFilters({...filters, location: e.target.value})}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Service Type */}
            <select
              value={filters.service_type}
              onChange={(e) => setFilters({...filters, service_type: e.target.value})}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Service Types</option>
              <option value="delivery">Delivery</option>
              <option value="pickup">Pickup</option>
              <option value="dine_in">Dine In</option>
            </select>
          </div>

          {/* Advanced Filters Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-orange-600 hover:text-orange-700"
          >
            <FunnelIcon className="w-5 h-5" />
            {showFilters ? 'Hide' : 'Show'} Advanced Filters
          </button>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4 pt-4 border-t">
              <div>
                <label className="block text-sm font-medium mb-2">Cuisine Type</label>
                <select
                  value={filters.cuisine}
                  onChange={(e) => setFilters({...filters, cuisine: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">All Cuisines</option>
                  <option value="italian">Italian</option>
                  <option value="chinese">Chinese</option>
                  <option value="indian">Indian</option>
                  <option value="mexican">Mexican</option>
                  <option value="american">American</option>
                  <option value="japanese">Japanese</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Dietary</label>
                <select
                  value={filters.dietary}
                  onChange={(e) => setFilters({...filters, dietary: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">All Options</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="gluten_free">Gluten Free</option>
                  <option value="halal">Halal</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Price Range</label>
                <div className="flex gap-2">
                  {['$', '$$', '$$$'].map((range, idx) => (
                    <button
                      key={range}
                      onClick={() => setFilters({...filters, price_range: ['low', 'medium', 'high'][idx]})}
                      className={`px-4 py-2 rounded-lg border ${
                        filters.price_range === ['low', 'medium', 'high'][idx]
                          ? 'bg-orange-500 text-white'
                          : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Min Rating</label>
                <div className="flex gap-2">
                  {[3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setFilters({...filters, min_rating: rating.toString()})}
                      className={`flex items-center gap-1 px-3 py-2 rounded-lg border ${
                        filters.min_rating === rating.toString()
                          ? 'bg-orange-500 text-white'
                          : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      <StarIcon className="w-4 h-4" />
                      {rating}+
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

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
            {providers.map((provider) => (
              <div
                key={provider.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2 border border-gray-100"
                onClick={() => fetchProviderMenu(provider.id)}
              >
                <div className="h-56 bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center relative overflow-hidden">
                  <img 
                    src={getUnsplashFoodImage(
                      provider.roles?.food_provider?.cuisine_type?.[0], 
                      provider.roles?.food_provider?.business_name
                    )}
                    alt={provider.roles?.food_provider?.business_name || provider.name}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center" style={{display: 'none'}}>
                    <span className="text-7xl drop-shadow-lg">🍽️</span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                </div>
                <div className="p-7">
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    {provider.roles?.food_provider?.business_name || provider.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {provider.roles?.food_provider?.description || 'Delicious food awaits! 🍽️'}
                  </p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-100 text-orange-700 text-xs font-bold rounded-full">
                      <span>🍴</span>
                      {getProviderBadge(provider)}
                    </span>
                    <div className="flex items-center gap-1.5 bg-yellow-50 px-3 py-1.5 rounded-full">
                      <StarIcon className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      <span className="text-sm font-bold text-gray-900">4.5</span>
                      <span className="text-xs text-gray-500">(120+)</span>
                    </div>
                  </div>

                  {provider.roles?.food_provider?.delivery_areas && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-5 p-3 bg-gray-50 rounded-lg">
                      <MapPinIcon className="w-5 h-5 text-orange-500" />
                      <span className="truncate font-medium">
                        {provider.roles.food_provider.delivery_areas.slice(0, 2).join(', ')}
                      </span>
                    </div>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      fetchProviderMenu(provider.id);
                    }}
                    className="mt-4 w-full px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:from-orange-600 hover:to-red-600 font-bold transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    <span>📋</span>
                    View Menu
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && providers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No food providers found</p>
            <p className="text-gray-400 text-sm mt-2">Try adjusting your filters</p>
          </div>
        )}
      </div>

      {/* Menu Modal */}
      {selectedProvider && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold">Menu</h2>
              <button
                onClick={() => {
                  setSelectedProvider(null);
                  setFoodItems([]);
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {foodItems.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No menu items available</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {foodItems.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{item.name}</h3>
                          <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                        </div>
                        <span className="text-lg font-bold text-orange-600 ml-4">
                          ${item.price?.toFixed(2)}
                        </span>
                      </div>
                      
                      {item.category && (
                        <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded mt-2">
                          {item.category}
                        </span>
                      )}
                      
                      <button
                        onClick={() => {
                          const provider = providers.find(p => p.id === selectedProvider);
                          addToCart(item, provider);
                        }}
                        className="mt-3 w-full px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center justify-center gap-2"
                      >
                        <ShoppingCartIcon className="w-5 h-5" />
                        Add to Cart
                      </button>
                    </div>
                  ))}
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
