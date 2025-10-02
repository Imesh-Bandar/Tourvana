import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  ShoppingCartIcon,
  TrashIcon,
  PlusIcon,
  MinusIcon,
  ArrowRightIcon,
  BuildingStorefrontIcon,
  CalendarDaysIcon,
  HomeIcon,
  UserIcon,
  CheckIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const CartPage = () => {
  const { isAuthenticated, user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [cart, setCart] = useState({
    items: [],
    totalItems: 0,
    subtotal: 0,
    loading: true,
    error: null
  });
  
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  
  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated]);
  
  const fetchCart = async () => {
    try {
      setCart(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await api.cart.getCart();
      
      if (response.success) {
        const { items, totalItems, subtotal } = response.data;
        
        setCart({
          items: items || [],
          totalItems: totalItems || 0,
          subtotal: subtotal || 0,
          loading: false,
          error: null
        });
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
      setCart(prev => ({
        ...prev,
        loading: false,
        error: error.message || 'Failed to load your cart'
      }));
      toast.error('Failed to load your cart');
    }
  };
  
  const handleUpdateQuantity = async (itemId, itemType, quantity) => {
    try {
      if (quantity < 1) return;
      
      await api.cart.updateCartItem({
        itemId,
        itemType,
        quantity
      });
      
      fetchCart();
    } catch (error) {
      console.error('Error updating quantity:', error);
      toast.error('Failed to update quantity');
    }
  };
  
  const handleRemoveItem = async (itemId, itemType) => {
    try {
      await api.cart.removeFromCart(itemId, itemType);
      toast.success('Item removed from cart');
      fetchCart();
    } catch (error) {
      console.error('Error removing item:', error);
      toast.error('Failed to remove item');
    }
  };
  
  const handleClearCart = async () => {
    if (!window.confirm('Are you sure you want to clear your cart?')) return;
    
    try {
      await api.cart.clearCart();
      toast.success('Cart cleared successfully');
      fetchCart();
    } catch (error) {
      console.error('Error clearing cart:', error);
      toast.error('Failed to clear cart');
    }
  };
  
  const handleCheckout = async () => {
    if (cart.items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    
    setCheckoutLoading(true);
    
    try {
      // Group cart items by type and provider
      const itemsByProviderAndType = cart.items.reduce((acc, item) => {
        const key = `${item.provider_id}_${item.type}`;
        if (!acc[key]) {
          acc[key] = {
            provider_id: item.provider_id,
            provider_name: item.provider_name,
            type: item.type,
            items: []
          };
        }
        acc[key].items.push(item);
        return acc;
      }, {});
      
      // For each group, create a separate booking
      const bookingPromises = Object.values(itemsByProviderAndType).map(async (group) => {
        switch (group.type) {
          case 'food_item':
          case 'food_package':
            return createFoodBooking(group);
          case 'event_ticket':
            return createEventBooking(group);
          case 'hotel_room':
            return createHotelBooking(group);
          case 'tour_package':
            return createTourBooking(group);
          default:
            throw new Error(`Unknown item type: ${group.type}`);
        }
      });
      
      const results = await Promise.all(bookingPromises);
      
      // Check if all bookings were successful
      const allSuccessful = results.every(result => result.success);
      
      if (allSuccessful) {
        // Clear cart after successful booking
        await api.cart.clearCart();
        toast.success('Your bookings have been created successfully!');
        navigate('/bookings');
      } else {
        toast.error('Some bookings failed. Please check your dashboard for details.');
      }
    } catch (error) {
      console.error('Error during checkout:', error);
      toast.error(error.message || 'Checkout failed. Please try again.');
    } finally {
      setCheckoutLoading(false);
    }
  };
  
  const createFoodBooking = async (group) => {
    try {
      // Prepare booking data for food items/packages
      const bookingData = {
        provider_id: group.provider_id,
        service_type: 'delivery',
        delivery_date: new Date(Date.now() + 3600000).toISOString(),
        items: group.items.map(item => ({
          item_id: item.type === 'food_item' ? item._id : null,
          package_id: item.type === 'food_package' ? item._id : null,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          special_instructions: item.special_instructions || ''
        })),
        delivery_address: {
          full_address: user?.address || '',
          city: user?.city || '',
          state: user?.state || '',
          postal_code: user?.postal_code || '',
          country: user?.country || ''
        },
        contact_name: user?.name || '',
        contact_email: user?.email || '',
        contact_phone: user?.phone || '',
        payment_method: 'credit_card',
        special_requests: ''
      };
      
      const response = await api.foodBooking.createFoodBooking(bookingData);
      return { success: response.success, data: response.data };
    } catch (error) {
      console.error('Error creating food booking:', error);
      return { success: false, error: error.message };
    }
  };
  
  const createEventBooking = async (group) => {
    try {
      // Process each event ticket separately
      const bookingPromises = group.items.map(async (item) => {
        const bookingData = {
          event_id: item._id,
          ticket_type: item.ticket_type || 'general',
          quantity: item.quantity,
          contact_name: user?.name || '',
          contact_email: user?.email || '',
          contact_phone: user?.phone || '',
          special_requests: item.special_instructions || ''
        };
        
        return api.eventBooking.createBooking(bookingData);
      });
      
      const results = await Promise.all(bookingPromises);
      return { success: results.every(r => r.success) };
    } catch (error) {
      console.error('Error creating event booking:', error);
      return { success: false, error: error.message };
    }
  };
  
  const createHotelBooking = async (group) => {
    try {
      // Process each hotel room separately
      const bookingPromises = group.items.map(async (item) => {
        const bookingData = {
          hotel_id: group.provider_id,
          room_id: item._id,
          check_in_date: item.check_in_date || new Date().toISOString(),
          check_out_date: item.check_out_date || new Date(Date.now() + 86400000).toISOString(),
          num_guests: item.num_guests || 1,
          contact_name: user?.name || '',
          contact_email: user?.email || '',
          contact_phone: user?.phone || '',
          special_requests: item.special_instructions || ''
        };
        
        return api.hotelBooking.createBooking(bookingData);
      });
      
      const results = await Promise.all(bookingPromises);
      return { success: results.every(r => r.success) };
    } catch (error) {
      console.error('Error creating hotel booking:', error);
      return { success: false, error: error.message };
    }
  };
  
  const createTourBooking = async (group) => {
    try {
      // Process each tour package separately
      const bookingPromises = group.items.map(async (item) => {
        const bookingData = {
          tour_guide_id: group.provider_id,
          destination: item.destination || 'Custom Destination',
          start_date: item.start_date || new Date().toISOString(),
          end_date: item.end_date || new Date(Date.now() + 86400000 * 3).toISOString(),
          number_of_people: item.number_of_people || 1,
          contact_name: user?.name || '',
          contact_email: user?.email || '',
          contact_phone: user?.phone || '',
          special_requests: item.special_instructions || ''
        };
        
        return api.tourGuideBooking.createBooking(bookingData);
      });
      
      const results = await Promise.all(bookingPromises);
      return { success: results.every(r => r.success) };
    } catch (error) {
      console.error('Error creating tour booking:', error);
      return { success: false, error: error.message };
    }
  };
  
  const getItemIcon = (type) => {
    switch (type) {
      case 'food_item':
      case 'food_package':
        return <BuildingStorefrontIcon className="w-6 h-6" />;
      case 'event_ticket':
        return <CalendarDaysIcon className="w-6 h-6" />;
      case 'hotel_room':
        return <HomeIcon className="w-6 h-6" />;
      case 'tour_package':
        return <GlobeAltIcon className="w-6 h-6" />;
      default:
        return <ShoppingCartIcon className="w-6 h-6" />;
    }
  };
  
  const formatItemType = (type) => {
    switch (type) {
      case 'food_item':
        return 'Food Item';
      case 'food_package':
        return 'Food Package';
      case 'event_ticket':
        return 'Event Ticket';
      case 'hotel_room':
        return 'Hotel Room';
      case 'tour_package':
        return 'Tour Package';
      default:
        return type;
    }
  };

  // Check if user is authenticated and has tourist role
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <UserIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Sign In Required</h2>
          <p className="text-gray-600 mb-6">
            Please sign in to view your cart and make bookings.
          </p>
          <Link
            to="/login"
            className="inline-block w-full py-3 bg-orange-500 text-white font-medium rounded-lg text-center hover:bg-orange-600 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const userRole = user?.primary_role || user?.role;
  if (userRole !== 'tourist') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <ExclamationTriangleIcon className="w-16 h-16 mx-auto text-yellow-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Restricted</h2>
          <p className="text-gray-600 mb-6">
            The cart feature is only available for tourists. 
            Please login with a tourist account to access the cart.
          </p>
          <Link
            to="/"
            className="inline-block w-full py-3 bg-orange-500 text-white font-medium rounded-lg text-center hover:bg-orange-600 transition-colors"
          >
            Go to Homepage
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Your Cart</h1>
          {cart.items.length > 0 && (
            <button
              onClick={handleClearCart}
              className="text-red-600 hover:text-red-800 flex items-center text-sm font-medium"
            >
              <TrashIcon className="w-4 h-4 mr-1" />
              Clear Cart
            </button>
          )}
        </div>
        
        {cart.loading ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your cart...</p>
          </div>
        ) : cart.error ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <ExclamationTriangleIcon className="w-12 h-12 mx-auto text-red-500 mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Error Loading Cart</h2>
            <p className="text-gray-600 mb-6">{cart.error}</p>
            <button
              onClick={fetchCart}
              className="px-6 py-2 bg-orange-500 text-white font-medium rounded-lg hover:bg-orange-600 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : cart.items.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <ShoppingCartIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Cart is Empty</h2>
            <p className="text-gray-600 mb-6">
              Looks like you haven't added any items to your cart yet.
            </p>
            <Link
              to="/browse"
              className="px-6 py-3 bg-orange-500 text-white font-medium rounded-lg inline-block hover:bg-orange-600 transition-colors"
            >
              Browse Services
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-6 border-b">
                  <h2 className="text-xl font-bold text-gray-900">Items ({cart.totalItems})</h2>
                </div>
                
                <div className="divide-y">
                  {cart.items.map((item) => (
                    <div key={`${item.type}-${item._id}`} className="p-6 flex flex-col sm:flex-row">
                      {/* Item Image */}
                      <div className="sm:w-24 sm:h-24 mb-4 sm:mb-0 flex-shrink-0">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-full object-cover rounded-md"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center rounded-md">
                            {getItemIcon(item.type)}
                          </div>
                        )}
                      </div>
                      
                      {/* Item Details */}
                      <div className="flex-1 sm:ml-6">
                        <div className="flex flex-col sm:flex-row sm:justify-between">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.name}</h3>
                            <p className="text-sm text-gray-500 mb-2">
                              {formatItemType(item.type)} • {item.provider_name}
                            </p>
                            {item.description && (
                              <p className="text-sm text-gray-700 line-clamp-2 mb-2">{item.description}</p>
                            )}
                          </div>
                          <div className="text-right mt-2 sm:mt-0">
                            <p className="text-lg font-semibold text-gray-900">${parseFloat(item.price).toFixed(2)}</p>
                          </div>
                        </div>
                        
                        {/* Item Actions */}
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center border border-gray-300 rounded-lg">
                            <button
                              onClick={() => handleUpdateQuantity(item._id, item.type, item.quantity - 1)}
                              className="px-3 py-1 text-gray-600 hover:bg-gray-100"
                            >
                              <MinusIcon className="w-4 h-4" />
                            </button>
                            <span className="px-3 py-1 text-gray-900">{item.quantity}</span>
                            <button
                              onClick={() => handleUpdateQuantity(item._id, item.type, item.quantity + 1)}
                              className="px-3 py-1 text-gray-600 hover:bg-gray-100"
                            >
                              <PlusIcon className="w-4 h-4" />
                            </button>
                          </div>
                          <button
                            onClick={() => handleRemoveItem(item._id, item.type)}
                            className="text-red-600 hover:text-red-800 flex items-center text-sm font-medium"
                          >
                            <TrashIcon className="w-4 h-4 mr-1" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>${cart.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Service Fee</span>
                    <span>${(cart.subtotal * 0.05).toFixed(2)}</span>
                  </div>
                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex justify-between font-bold text-gray-900">
                      <span>Total</span>
                      <span>${(cart.subtotal * 1.05).toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      *Additional charges may apply based on booking type
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={handleCheckout}
                  disabled={checkoutLoading || cart.items.length === 0}
                  className="w-full py-3 bg-orange-500 text-white font-semibold rounded-lg flex items-center justify-center hover:bg-orange-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {checkoutLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-3"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      Proceed to Checkout
                      <ArrowRightIcon className="w-5 h-5 ml-2" />
                    </>
                  )}
                </button>
                
                <div className="mt-6 text-center">
                  <Link
                    to="/browse"
                    className="text-orange-600 hover:text-orange-800 font-medium text-sm flex items-center justify-center"
                  >
                    <ArrowRightIcon className="w-4 h-4 transform rotate-180 mr-2" />
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
