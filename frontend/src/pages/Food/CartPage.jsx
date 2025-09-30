import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon,
  MapPinIcon,
  ClockIcon,
  CreditCardIcon,
  TruckIcon,
  BuildingStorefrontIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import { foodBookingAPI } from '../../services/api';
import { getUnsplashImage } from '../../utils/imageUtils';

const CartPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [cart, setCart] = useState(location.state?.cart || []);
  const [provider, setProvider] = useState(location.state?.provider || null);
  const [serviceType, setServiceType] = useState('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!cart.length) {
      navigate('/browse/food');
    }
  }, [cart, navigate]);

  const updateQuantity = (itemId, delta) => {
    setCart(prevCart => 
      prevCart.map(item => {
        if (item.id === itemId) {
          const newQuantity = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const removeItem = (itemId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== itemId));
  };

  const getSubtotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getDeliveryFee = () => {
    return serviceType === 'delivery' ? 3.99 : 0;
  };

  const getTax = () => {
    return (getSubtotal() + getDeliveryFee()) * 0.08; // 8% tax
  };

  const getTotal = () => {
    return getSubtotal() + getDeliveryFee() + getTax();
  };

  const handleCheckout = async () => {
    if (!deliveryAddress && serviceType === 'delivery') {
      alert('Please enter a delivery address');
      return;
    }

    setLoading(true);
    try {
      const bookingData = {
        provider_id: provider?.id,
        items: cart.map(item => ({
          item_id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        service_type: serviceType,
        delivery_address: serviceType === 'delivery' ? deliveryAddress : 'N/A',
        special_requests: specialRequests,
        total_amount: getTotal()
      };

      const response = await foodBookingAPI.createBooking(bookingData);
      
      if (response.success) {
        alert(`Order placed successfully! Order ID: ${response.data.booking.booking_number}`);
        navigate('/tourist/dashboard');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert(error.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (!cart.length) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Add some delicious items to get started!</p>
          <button
            onClick={() => navigate('/browse/food')}
            className="btn-primary px-6 py-3 font-semibold"
          >
            Browse Restaurants
          </button>
        </div>
      </div>
    );
  }

  const restaurantImage = getUnsplashImage('food', 400, 200, 
    provider?.roles?.food_provider?.cuisine_type?.[0] || 'restaurant'
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeftIcon className="w-6 h-6 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Your Order</h1>
              <p className="text-gray-600">Review and confirm your items</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Restaurant Info */}
            {provider && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="flex">
                  <div className="w-24 h-24 flex-shrink-0">
                    <img
                      src={restaurantImage}
                      alt={provider.roles?.food_provider?.business_name || provider.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 p-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {provider.roles?.food_provider?.business_name || provider.name}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {provider.roles?.food_provider?.description || 'Restaurant'}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <ClockIcon className="w-4 h-4" />
                        <span>25-35 min</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPinIcon className="w-4 h-4" />
                        <span>2.5 km away</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Cart Items */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Order Items</h2>
              </div>
              
              <div className="divide-y divide-gray-200">
                {cart.map((item) => {
                  const itemImage = getUnsplashImage('food', 200, 150, item.category || 'food');
                  
                  return (
                    <div key={item.id} className="p-6">
                      <div className="flex gap-4">
                        <div className="w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden">
                          <img
                            src={itemImage}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="font-semibold text-gray-900">{item.name}</h3>
                              <p className="text-gray-600 text-sm">
                                {item.description?.slice(0, 60)}...
                              </p>
                            </div>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="p-1 text-red-500 hover:text-red-700 transition-colors"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => updateQuantity(item.id, -1)}
                                className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                              >
                                <MinusIcon className="w-4 h-4" />
                              </button>
                              <span className="font-semibold text-lg">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.id, 1)}
                                className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                              >
                                <PlusIcon className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-orange-600 text-lg">
                                ${(item.price * item.quantity).toFixed(2)}
                              </div>
                              <div className="text-gray-500 text-sm">
                                ${item.price.toFixed(2)} each
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Service Type Selection */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Type</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { value: 'delivery', label: 'Delivery', icon: TruckIcon, desc: 'Delivered to your door' },
                  { value: 'pickup', label: 'Pickup', icon: BuildingStorefrontIcon, desc: 'Collect from restaurant' },
                  { value: 'dine_in', label: 'Dine In', icon: UserIcon, desc: 'Eat at restaurant' }
                ].map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.value}
                      onClick={() => setServiceType(option.value)}
                      className={`p-4 rounded-lg border-2 transition-colors text-left ${
                        serviceType === option.value
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <Icon className={`w-6 h-6 ${serviceType === option.value ? 'text-orange-500' : 'text-gray-400'}`} />
                        <span className="font-semibold">{option.label}</span>
                      </div>
                      <p className="text-sm text-gray-600">{option.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Delivery Address */}
            {serviceType === 'delivery' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery Address</h3>
                <div className="relative">
                  <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Enter your delivery address..."
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
            )}

            {/* Special Requests */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Special Requests</h3>
              <textarea
                placeholder="Any special instructions for your order..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              />
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">${getSubtotal().toFixed(2)}</span>
                </div>
                
                {serviceType === 'delivery' && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="font-semibold">${getDeliveryFee().toFixed(2)}</span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-semibold">${getTax().toFixed(2)}</span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Total</span>
                    <span className="text-2xl font-bold text-orange-600">
                      ${getTotal().toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={loading || (serviceType === 'delivery' && !deliveryAddress)}
                className="w-full btn-primary py-4 font-semibold text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <>
                    <CreditCardIcon className="w-5 h-5" />
                    Place Order
                  </>
                )}
              </button>

              <div className="mt-4 text-center text-sm text-gray-500">
                <p>Estimated delivery: 25-35 minutes</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;