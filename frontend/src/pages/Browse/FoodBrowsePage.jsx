import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchAPI, foodBookingAPI } from '../../services/api';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  StarIcon,
  ClockIcon,
  MapPinIcon,
  ShoppingCartIcon
} from '@heroicons/react/24/outline';

const FoodBrowsePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [providers, setProviders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);

  const [filters, setFilters] = useState({
    search_query: '',
    location: '',
    cuisine_type: '',
    price_range: '',
    rating: '',
    delivery_available: false
  });

  useEffect(() => {
    fetchFoodProviders();
  }, [filters]);

  const fetchFoodProviders = async () => {
    try {
      setLoading(true);
      const response = await searchAPI.getProvidersByCategory('food_provider', {
        ...filters,
        provider_type: 'food_provider'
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

  const fetchMenuItems = async (providerId) => {
    try {
      setLoading(true);
      // This would need a menu items API endpoint
      // For now, we'll create sample menu items
      const sampleItems = [
        {
          _id: '1',
          name: 'Margherita Pizza',
          description: 'Fresh tomatoes, mozzarella, basil',
          price: 15.99,
          category: 'Pizza',
          image: '/api/placeholder/300/200',
          available: true
        },
        {
          _id: '2',
          name: 'Caesar Salad',
          description: 'Romaine lettuce, croutons, parmesan',
          price: 12.99,
          category: 'Salad',
          image: '/api/placeholder/300/200',
          available: true
        },
        {
          _id: '3',
          name: 'Grilled Salmon',
          description: 'Fresh salmon with vegetables',
          price: 24.99,
          category: 'Main Course',
          image: '/api/placeholder/300/200',
          available: true
        }
      ];
      setMenuItems(sampleItems);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(cartItem => cartItem._id === item._id);
      if (existing) {
        return prev.map(cartItem =>
          cartItem._id === item._id
            ? { ...cartItem, quantity: cartItem.quantity + quantity }
            : cartItem
        );
      }
      return [...prev, { ...item, quantity }];
    });
  };

  const removeFromCart = (itemId) => {
    setCart(prev => prev.filter(item => item._id !== itemId));
  };

  const updateCartQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item._id === itemId ? { ...item, quantity } : item
      )
    );
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleOrder = async () => {
    if (!selectedProvider || cart.length === 0) {
      alert('Please select items to order');
      return;
    }

    try {
      const orderData = {
        provider_id: selectedProvider._id,
        items: cart.map(item => ({
          food_item_id: item._id,
          quantity: item.quantity,
          unit_price: item.price
        })),
        total_amount: getTotalPrice(),
        service_type: 'delivery', // or 'pickup'
        delivery_address: '', // This should be collected from user
        special_requests: ''
      };

      const response = await foodBookingAPI.createBooking(orderData);
      
      if (response.success) {
        alert('Order placed successfully!');
        setCart([]);
        navigate('/tourist/dashboard');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order. Please try again.');
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Browse Food & Restaurants</h1>
              <p className="text-gray-600 mt-1">Discover delicious meals from local providers</p>
            </div>
            <button
              onClick={() => setShowCart(true)}
              className="relative bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 flex items-center gap-2"
            >
              <ShoppingCartIcon className="w-5 h-5" />
              Cart ({cart.length})
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search restaurants or dishes..."
                  value={filters.search_query}
                  onChange={(e) => handleFilterChange('search_query', e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <input
                type="text"
                placeholder="Enter location"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cuisine Type</label>
              <select
                value={filters.cuisine_type}
                onChange={(e) => handleFilterChange('cuisine_type', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              >
                <option value="">All Cuisines</option>
                <option value="italian">Italian</option>
                <option value="chinese">Chinese</option>
                <option value="indian">Indian</option>
                <option value="mexican">Mexican</option>
                <option value="american">American</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
              <select
                value={filters.price_range}
                onChange={(e) => handleFilterChange('price_range', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Any Price</option>
                <option value="budget">$ Budget</option>
                <option value="moderate">$$ Moderate</option>
                <option value="expensive">$$$ Expensive</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Providers List */}
          <div className="lg:col-span-1">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Food Providers</h2>
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
                </div>
              ) : providers.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No food providers found</p>
                </div>
              ) : (
                providers.map((provider) => (
                  <div
                    key={provider._id}
                    onClick={() => {
                      setSelectedProvider(provider);
                      fetchMenuItems(provider._id);
                    }}
                    className={`bg-white rounded-lg shadow-sm p-4 cursor-pointer hover:shadow-md transition-shadow ${
                      selectedProvider?._id === provider._id ? 'ring-2 ring-orange-500' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={provider.profile_picture || '/api/placeholder/60/60'}
                        alt={provider.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">
                          {provider.roles?.food_provider?.business_name || provider.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex items-center">
                            <StarIcon className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            <span className="text-sm text-gray-600 ml-1">
                              {provider.average_rating?.toFixed(1) || '0.0'}
                            </span>
                          </div>
                          <span className="text-gray-300">•</span>
                          <span className="text-sm text-gray-600">
                            {provider.roles?.food_provider?.cuisine_type || 'Various'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          <MapPinIcon className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-500">{provider.location || 'Location not specified'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Menu Items */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {selectedProvider ? `Menu - ${selectedProvider.roles?.food_provider?.business_name || selectedProvider.name}` : 'Select a Provider'}
            </h2>
            
            {selectedProvider ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {menuItems.map((item) => (
                  <div key={item._id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        <span className="text-lg font-bold text-orange-600">${item.price}</span>
                      </div>
                      <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                          {item.category}
                        </span>
                        <button
                          onClick={() => addToCart(item)}
                          disabled={!item.available}
                          className={`px-4 py-2 rounded-lg text-sm font-medium ${
                            item.available
                              ? 'bg-orange-500 text-white hover:bg-orange-600'
                              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          }`}
                        >
                          {item.available ? 'Add to Cart' : 'Unavailable'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MagnifyingGlassIcon className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Choose a Food Provider</h3>
                <p className="text-gray-500">Select a restaurant or food provider from the list to view their menu</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Your Order</h2>
                <button
                  onClick={() => setShowCart(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">Your cart is empty</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.map((item) => (
                      <div key={item._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded object-cover"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.name}</h4>
                          <p className="text-sm text-gray-600">${item.price} each</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateCartQuantity(item._id, item.quantity - 1)}
                            className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                          >
                            -
                          </button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(item._id, item.quantity + 1)}
                            className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item._id)}
                          className="text-red-500 hover:text-red-700 ml-2"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-semibold">Total:</span>
                      <span className="text-xl font-bold text-orange-600">${getTotalPrice().toFixed(2)}</span>
                    </div>
                    <button
                      onClick={handleOrder}
                      className="w-full bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 font-medium"
                    >
                      Place Order
                    </button>
                  </div>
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