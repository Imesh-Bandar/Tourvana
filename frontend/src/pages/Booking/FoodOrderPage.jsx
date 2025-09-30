import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { validateBookingData, formatBookingData, calculateTotalCost } from '../../utils/bookingUtils';
import Alert from '../../components/common/Alert';
import {
  ShoppingCartIcon,
  PlusIcon,
  MinusIcon,
  ArrowLeftIcon,
  MapPinIcon,
  ClockIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';

const FoodOrderPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const provider = location.state?.provider;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState({});
  const [menuLoading, setMenuLoading] = useState(true);

  const [orderDetails, setOrderDetails] = useState({
    delivery_address: {
      street: '',
      city: '',
      postal_code: '',
      additional_notes: ''
    },
    delivery_date: '',
    delivery_time: '',
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: '',
    special_requests: '',
    dietary_restrictions: []
  });

  useEffect(() => {
    if (provider) {
      fetchMenuItems();
    }
  }, [provider]);

  const fetchMenuItems = async () => {
    try {
      setMenuLoading(true);
      // Fetch menu items for this food provider
      const response = await api.get('/food-provider/menu/all', {
        params: { provider_id: provider._id }
      });
      
      if (response.success) {
        setMenuItems(response.data.menuItems || []);
      }
    } catch (err) {
      console.error('Error fetching menu items:', err);
      setError('Failed to load menu items');
    } finally {
      setMenuLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('delivery_address.')) {
      const field = name.split('.')[1];
      setOrderDetails(prev => ({
        ...prev,
        delivery_address: {
          ...prev.delivery_address,
          [field]: value
        }
      }));
    } else {
      setOrderDetails(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const addToCart = (menuItem) => {
    setCart(prev => ({
      ...prev,
      [menuItem._id]: {
        ...menuItem,
        quantity: (prev[menuItem._id]?.quantity || 0) + 1
      }
    }));
  };

  const removeFromCart = (itemId) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[itemId]) {
        if (newCart[itemId].quantity > 1) {
          newCart[itemId].quantity -= 1;
        } else {
          delete newCart[itemId];
        }
      }
      return newCart;
    });
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    
    setCart(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        quantity: quantity
      }
    }));
  };

  const calculateTotal = () => {
    return Object.values(cart).reduce((total, item) => {
      return total + (parseFloat(item.price) * item.quantity);
    }, 0);
  };

  const getCartItems = () => {
    return Object.values(cart).filter(item => item.quantity > 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const cartItems = getCartItems();
      
      // Prepare form data for validation
      const formDataForValidation = {
        ...orderDetails,
        items: cartItems.map(item => ({
          menu_item_id: item._id,
          quantity: item.quantity
        }))
      };

      // Validate the form data
      const validation = validateBookingData(formDataForValidation, 'food');
      if (!validation.isValid) {
        setError(validation.errors.join('; '));
        return;
      }

      // Format the data for API submission
      const orderData = formatBookingData(formDataForValidation, 'food', provider);

      const response = await api.foodBooking.createBooking(orderData);

      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/tourist/dashboard');
        }, 2000);
      }
    } catch (err) {
      console.error('Error creating food order:', err);
      setError(err.message || 'Failed to create food order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!provider) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Provider Selected</h2>
          <p className="text-gray-600 mb-4">Please select a food provider to place an order.</p>
          <button
            onClick={() => navigate('/home')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Browse Providers
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-md p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed!</h2>
          <p className="text-gray-600 mb-4">
            Your food order has been sent to the provider. You will be notified once they confirm your order.
          </p>
          <p className="text-sm text-gray-500">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5 mr-2" />
              <span>Back</span>
            </button>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900">
                {provider.roles?.food_provider?.business_name || provider.name}
              </h1>
              <p className="text-gray-600">Place Your Order</p>
            </div>
            <div className="flex items-center text-orange-600">
              <ShoppingCartIcon className="w-6 h-6 mr-2" />
              <span className="font-semibold">{getCartItems().length} items</span>
            </div>
          </div>
        </div>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <Alert 
            type="error" 
            message={error} 
            onClose={() => setError(null)}
            autoClose={true}
            duration={5000}
          />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Menu Items */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Menu Items</h2>
            
            {menuLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading menu...</p>
              </div>
            ) : menuItems.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600">No menu items available</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {menuItems.map((item) => (
                  <div key={item._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
                        <span className="text-lg font-bold text-orange-600">
                          ${parseFloat(item.price).toFixed(2)}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                      
                      {item.category && (
                        <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full mb-3">
                          {item.category}
                        </span>
                      )}
                      
                      {item.dietary_info && item.dietary_info.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {item.dietary_info.map((info, idx) => (
                            <span key={idx} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                              {info}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        {cart[item._id] ? (
                          <div className="flex items-center space-x-3">
                            <button
                              onClick={() => removeFromCart(item._id)}
                              className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors"
                            >
                              <MinusIcon className="w-4 h-4" />
                            </button>
                            <span className="font-semibold">{cart[item._id].quantity}</span>
                            <button
                              onClick={() => addToCart(item)}
                              className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors"
                            >
                              <PlusIcon className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(item)}
                            disabled={!item.is_available}
                            className={`px-4 py-2 rounded-lg transition-colors ${
                              item.is_available
                                ? 'bg-orange-500 text-white hover:bg-orange-600'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                          >
                            {item.is_available ? 'Add to Cart' : 'Not Available'}
                          </button>
                        )}
                        
                        {!item.is_available && (
                          <span className="text-red-500 text-sm font-medium">Out of Stock</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Order Summary & Details */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h3>
              
              {/* Cart Items */}
              {getCartItems().length > 0 ? (
                <div className="space-y-3 mb-4">
                  {getCartItems().map((item) => (
                    <div key={item._id} className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-gray-900">{item.name}</p>
                        <p className="text-sm text-gray-600">
                          ${parseFloat(item.price).toFixed(2)} × {item.quantity}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors"
                        >
                          <MinusIcon className="w-3 h-3" />
                        </button>
                        <span className="text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          className="w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors"
                        >
                          <PlusIcon className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  <div className="border-t pt-3">
                    <div className="flex justify-between items-center font-bold text-lg">
                      <span>Subtotal:</span>
                      <span>${calculateTotal().toFixed(2)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">+ delivery fee & tax</p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-600 mb-4">Your cart is empty</p>
              )}

              {/* Order Details Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Delivery Address *
                  </label>
                  <input
                    type="text"
                    name="delivery_address.street"
                    value={orderDetails.delivery_address.street}
                    onChange={handleInputChange}
                    placeholder="Street address"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    name="delivery_address.city"
                    value={orderDetails.delivery_address.city}
                    onChange={handleInputChange}
                    placeholder="City"
                    required
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  />
                  <input
                    type="text"
                    name="delivery_address.postal_code"
                    value={orderDetails.delivery_address.postal_code}
                    onChange={handleInputChange}
                    placeholder="Postal Code"
                    required
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Delivery Date *
                    </label>
                    <input
                      type="date"
                      name="delivery_date"
                      value={orderDetails.delivery_date}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split('T')[0]}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Delivery Time *
                    </label>
                    <input
                      type="time"
                      name="delivery_time"
                      value={orderDetails.delivery_time}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Name *
                  </label>
                  <input
                    type="text"
                    name="contact_name"
                    value={orderDetails.contact_name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Phone *
                  </label>
                  <input
                    type="tel"
                    name="contact_phone"
                    value={orderDetails.contact_phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Special Requests
                  </label>
                  <textarea
                    name="special_requests"
                    value={orderDetails.special_requests}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Any special instructions..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  ></textarea>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || getCartItems().length === 0}
                  className="w-full py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Placing Order...' : 'Place Order'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodOrderPage;