import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  ArrowLeftIcon,
  ShoppingCartIcon,
  PlusIcon,
  MinusIcon,
  StarIcon,
  MapPinIcon,
  PhoneIcon
} from '@heroicons/react/24/outline';

const RestaurantMenuPage = () => {
  const { providerId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [provider, setProvider] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    fetchProviderAndMenu();
  }, [providerId]);

  const fetchProviderAndMenu = async () => {
    try {
      setLoading(true);

      // Fetch provider details
      const providerResponse = await api.search.getProviderDetails(providerId);
      if (providerResponse.success) {
        setProvider(providerResponse.data);
      }

      // Fetch menu items using the correct API endpoint
      const menuResponse = await api.foodProvider.getMenuItemsByProvider(providerId);

      if (menuResponse.success) {
        setMenuItems(menuResponse.data || []);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load restaurant menu');
      toast.error('Failed to load restaurant menu');
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...new Set(menuItems.map(item => item.category))];

  const filteredItems = selectedCategory === 'all'
    ? menuItems
    : menuItems.filter(item => item.category === selectedCategory);

  const addToCart = (item) => {
    if (!user) {
      toast.error('Please login to add items to cart');
      navigate('/signin');
      return;
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem._id === item._id);
      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem._id === item._id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      } else {
        return [...prevCart, { ...item, quantity: 1 }];
      }
    });
    toast.success(`${item.name} added to cart`);
  };

  const removeFromCart = (itemId) => {
    setCart(prevCart => {
      return prevCart.reduce((acc, cartItem) => {
        if (cartItem._id === itemId) {
          if (cartItem.quantity > 1) {
            acc.push({ ...cartItem, quantity: cartItem.quantity - 1 });
          }
        } else {
          acc.push(cartItem);
        }
        return acc;
      }, []);
    });
  };

  const getItemQuantityInCart = (itemId) => {
    const cartItem = cart.find(item => item._id === itemId);
    return cartItem ? cartItem.quantity : 0;
  };

  const getTotalCartItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalCartAmount = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const proceedToCheckout = () => {
    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    navigate('/booking/food-order', {
      state: {
        provider,
        cartItems: cart,
        totalAmount: getTotalCartAmount()
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Restaurant not found</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/browse/food')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Browse Restaurants
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeftIcon className="w-5 h-5 mr-2" />
              Back
            </button>

            {user && (
              <button
                onClick={proceedToCheckout}
                className="relative bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors flex items-center"
              >
                <ShoppingCartIcon className="w-5 h-5 mr-2" />
                Cart ({getTotalCartItems()})
                {getTotalCartItems() > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                    {getTotalCartItems()}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Restaurant Info */}
      <div className="bg-gradient-to-r from-orange-500 to-pink-500 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-6">
            {provider.profile_picture && (
              <img
                src={provider.profile_picture}
                alt={provider.name}
                className="w-24 h-24 rounded-full object-cover border-4 border-white"
              />
            )}
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{provider.name}</h1>
              <div className="flex items-center gap-4 text-sm opacity-90">
                {provider.roles?.food_provider?.cuisine_types && (
                  <span>Cuisine: {provider.roles.food_provider.cuisine_types.join(', ')}</span>
                )}
                <div className="flex items-center">
                  <StarIcon className="w-4 h-4 mr-1 fill-yellow-300" />
                  <span>{provider.average_rating?.toFixed(1) || '4.5'}</span>
                </div>
                {provider.location && (
                  <div className="flex items-center">
                    <MapPinIcon className="w-4 h-4 mr-1" />
                    <span>{provider.location}</span>
                  </div>
                )}
                {provider.contact_number && (
                  <div className="flex items-center">
                    <PhoneIcon className="w-4 h-4 mr-1" />
                    <span>{provider.contact_number}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Filter */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Menu Categories</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedCategory === category
                  ? 'bg-orange-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-orange-50 border border-gray-300'
                  }`}
              >
                {category === 'all' ? 'All Items' : category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const quantityInCart = getItemQuantityInCart(item._id);

            return (
              <div key={item._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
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
                    <span className={`px-2 py-1 rounded-full text-xs ${item.is_available
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                      }`}>
                      {item.is_available ? 'Available' : 'Unavailable'}
                    </span>
                  </div>

                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{item.description}</p>

                  {item.ingredients && item.ingredients.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs text-gray-500">
                        Ingredients: {item.ingredients.slice(0, 3).join(', ')}
                        {item.ingredients.length > 3 && '...'}
                      </p>
                    </div>
                  )}

                  {item.dietary_info && item.dietary_info.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {item.dietary_info.map((info, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                        >
                          {info}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-orange-600">
                      ${item.price?.toFixed(2)}
                    </span>

                    {item.is_available ? (
                      <div className="flex items-center">
                        {quantityInCart > 0 ? (
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => removeFromCart(item._id)}
                              className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                            >
                              <MinusIcon className="w-4 h-4" />
                            </button>
                            <span className="font-semibold">{quantityInCart}</span>
                            <button
                              onClick={() => addToCart(item)}
                              className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600"
                            >
                              <PlusIcon className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(item)}
                            className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors flex items-center"
                          >
                            <PlusIcon className="w-4 h-4 mr-1" />
                            Add to Cart
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-400 text-sm">Out of Stock</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600">No items found in this category.</p>
          </div>
        )}
      </div>

      {/* Floating Cart Summary */}
      {cart.length > 0 && (
        <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg p-4 border border-gray-200">
          <div className="text-sm text-gray-600 mb-2">
            {getTotalCartItems()} item{getTotalCartItems() > 1 ? 's' : ''} in cart
          </div>
          <div className="text-lg font-bold text-gray-900 mb-3">
            Total: ${getTotalCartAmount().toFixed(2)}
          </div>
          <button
            onClick={proceedToCheckout}
            className="w-full bg-orange-500 text-white py-2 px-4 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Proceed to Checkout
          </button>
        </div>
      )}
    </div>
  );
};

export default RestaurantMenuPage;