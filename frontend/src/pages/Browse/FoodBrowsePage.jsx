import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { foodProviderAPI } from '../../services/api';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  StarIcon,
  MapPinIcon,
  ShoppingCartIcon,
  PlusIcon,
  TagIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';

const FoodBrowsePage = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('packages');
  const [packages, setPackages] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search_query: '',
    category: '',
    min_price: '',
    max_price: '',
    dietary_info: '',
    is_available: true
  });

  useEffect(() => {
    fetchFoodData();
    if (user) {
      fetchCartCount();
    }
  }, [activeTab, filters, user]);

  const fetchFoodData = async () => {
    try {
      setLoading(true);
      const [packagesResponse, menuResponse] = await Promise.all([
        // Use correct public endpoints
        api.get('/public/food/packages'),
        api.get('/public/food/menu-items')
      ]);

      // Handle packages response - API returns data.packages
      if (packagesResponse.success && packagesResponse.data) {
        const packagesData = packagesResponse.data.packages || packagesResponse.data;
        const packagesArray = Array.isArray(packagesData) ? packagesData : [];
        
        // Filter packages based on filters
        const filteredPackages = applyFilters(packagesArray, 'package');
        setPackages(filteredPackages);
        console.log('Packages loaded:', filteredPackages.length);
      } else {
        setPackages([]);
        console.error('Invalid package data format:', packagesResponse);
      }

      // Handle menu items response - API returns data.food_items
      if (menuResponse.success && menuResponse.data) {
        const menuData = menuResponse.data.food_items || menuResponse.data;
        const menuArray = Array.isArray(menuData) ? menuData : [];
        
        // Filter menu items based on filters
        const filteredMenu = applyFilters(menuArray, 'menu_item');
        setMenuItems(filteredMenu);
        console.log('Menu items loaded:', filteredMenu.length);
      } else {
        setMenuItems([]);
        console.error('Invalid menu data format:', menuResponse);
      }
    } catch (error) {
      console.error('Error fetching food data:', error);
      setPackages([]);
      setMenuItems([]);
    } finally {
      setLoading(false);
    }
  };

  // Apply filters to packages or menu items
  const applyFilters = (items, type) => {
    return items.filter(item => {
      // Search query filter
      if (filters.search_query) {
        const query = filters.search_query.toLowerCase();
        const itemName = (item.name || item.display_name || '').toLowerCase();
        const itemDesc = (item.description || '').toLowerCase();
        const category = (item.category || '').toLowerCase();
        
        if (!itemName.includes(query) && !itemDesc.includes(query) && !category.includes(query)) {
          return false;
        }
      }

      // Category filter
      if (filters.category && item.category) {
        if (!item.category.toLowerCase().includes(filters.category.toLowerCase())) {
          return false;
        }
      }

      // Price filter
      const price = getItemPrice(item);
      if (filters.min_price && price < parseFloat(filters.min_price)) {
        return false;
      }
      if (filters.max_price && price > parseFloat(filters.max_price)) {
        return false;
      }

      // Dietary info filter
      if (filters.dietary_info && item.dietary_info) {
        if (!item.dietary_info.some(info => 
          info.toLowerCase().includes(filters.dietary_info.toLowerCase())
        )) {
          return false;
        }
      }

      // Availability filter
      if (filters.is_available && !item.is_available) {
        return false;
      }

      return true;
    });
  };

  const fetchCartCount = async () => {
    try {
      const response = await api.cart.getCartCount();

      // Check if response exists and has the expected structure
      if (response && response.success && response.data) {
        setCartCount(response.data.count || 0);
      } else {
        // Handle case where response structure is not as expected
        console.log('Cart count response not in expected format:', response);
        setCartCount(0);
      }
    } catch (error) {
      console.error('Error fetching cart count:', error);
      // Set count to 0 on error
      setCartCount(0);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const addToCart = async (item, type = 'food_item') => {
    if (!user) {
      toast.error('Please login to add items to cart');
      navigate('/signin');
      return;
    }

    try {
      const cartItem = {
        item_type: type === 'package' ? 'package' : 'food_item',
        item_id: item._id,
        quantity: 1,
        special_instructions: ''
      };

      const response = await api.cart.addToCart(cartItem);

      if (response.success) {
        toast.success(`${item.name || item.display_name} added to cart`);
        fetchCartCount(); // Update cart count
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error(error.message || 'Failed to add item to cart');
    }
  };

  const proceedToCheckout = () => {
    navigate('/cart');
  };

  const getItemPrice = (item) => {
    const price = item?.price ?? item?.total_price;
    if (price && typeof price === 'object' && price.$numberDecimal) {
      return parseFloat(price.$numberDecimal);
    }
    if (typeof price === 'number') return price;
    return parseFloat(price || 0);
  };

  const formatPrice = (price) => {
    if (price && typeof price === 'object' && price.$numberDecimal) {
      return parseFloat(price.$numberDecimal).toFixed(2);
    }
    return (typeof price === 'number' ? price : parseFloat(price || 0)).toFixed(2);
  };

  const clearFilters = () => {
    setFilters({
      search_query: '',
      category: '',
      min_price: '',
      max_price: '',
      dietary_info: '',
      is_available: true
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-pink-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Delicious Food & Packages</h1>
            <p className="text-xl opacity-90 mb-6">
              Discover amazing food packages and individual items from local providers
            </p>

            <div className="flex justify-center space-x-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{packages.length}</div>
                <div className="text-sm opacity-80">Food Packages</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{menuItems.length}</div>
                <div className="text-sm opacity-80">Menu Items</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Cart Summary */}
        {user && cartCount > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <ShoppingCartIcon className="w-6 h-6 text-orange-600" />
                <span className="font-medium text-orange-900">
                  {cartCount} items in cart
                </span>
              </div>
              <button
                onClick={proceedToCheckout}
                className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
              >
                View Cart
              </button>
            </div>
          </div>
        )}

        {/* Tabs and Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          {/* Tab Navigation */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex space-x-4">
              <button
                onClick={() => setActiveTab('packages')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'packages'
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                Food Packages ({packages.length})
              </button>
              <button
                onClick={() => setActiveTab('items')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'items'
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                Individual Items ({menuItems.length})
              </button>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <FunnelIcon className="w-5 h-5" />
              {showFilters ? 'Hide' : 'Show'} Filters
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={filters.search_query}
              onChange={(e) => handleFilterChange('search_query', e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input
                  type="text"
                  placeholder="e.g., breakfast, lunch"
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Price ($)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={filters.min_price}
                  onChange={(e) => handleFilterChange('min_price', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Price ($)</label>
                <input
                  type="number"
                  placeholder="Any"
                  value={filters.max_price}
                  onChange={(e) => handleFilterChange('max_price', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dietary Info</label>
                <input
                  type="text"
                  placeholder="e.g., vegetarian, gluten_free"
                  value={filters.dietary_info}
                  onChange={(e) => handleFilterChange('dietary_info', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="md:col-span-4 flex justify-end">
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeTab === 'packages' ? (
              packages.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-orange-100 rounded-full mb-4">
                    <span className="text-4xl">🍽️</span>
                  </div>
                  <p className="text-gray-500 text-lg font-medium mb-2">No food packages found</p>
                  <p className="text-gray-400 text-sm">Try adjusting your filters or search query</p>
                </div>
              ) : (
                packages.map((pkg) => (
                  <div key={pkg._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="h-48 bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center relative">
                      <span className="text-6xl">🍽️</span>
                      <div className="absolute top-3 right-3">
                        <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded-full text-xs font-semibold">
                          PACKAGE
                        </span>
                      </div>
                      {!pkg.is_available && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                          <span className="text-white font-bold">UNAVAILABLE</span>
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{pkg.name}</h3>
                      <p className="text-sm text-gray-600 mb-3 capitalize">{(pkg.category || '').replace('_', ' ')}</p>

                      <div className="mb-3">
                        <p className="text-xs text-gray-500">Includes {pkg.items?.length || 0} items</p>
                      </div>

                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-xl font-bold text-orange-600">
                            ${formatPrice(getItemPrice(pkg))}
                          </span>
                        </div>
                        {pkg.provider_id?.average_rating && (
                          <div className="flex items-center">
                            <StarIcon className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="text-sm font-medium text-gray-700 ml-1">
                              {pkg.provider_id.average_rating.toFixed(1)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/package/${pkg._id}`)}
                          className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => addToCart(pkg, 'package')}
                          disabled={!pkg.is_available}
                          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1 ${pkg.is_available
                            ? 'bg-orange-500 text-white hover:bg-orange-600'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                        >
                          <PlusIcon className="w-4 h-4" />
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )
            ) : (
              menuItems.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                    <span className="text-4xl">🍲</span>
                  </div>
                  <p className="text-gray-500 text-lg font-medium mb-2">No menu items found</p>
                  <p className="text-gray-400 text-sm">Try adjusting your filters or search query</p>
                </div>
              ) : (
                menuItems.map((item) => (
                  <div key={item._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="h-48 bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center relative">
                      <span className="text-6xl">🍲</span>
                      <div className="absolute top-3 right-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${item.is_available
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                          }`}>
                          {item.is_available ? 'AVAILABLE' : 'UNAVAILABLE'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{item.name}</h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>

                      <div className="mb-3">
                        <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full capitalize">
                          {item.category}
                        </span>
                      </div>

                      {item.dietary_info && item.dietary_info.length > 0 && (
                        <div className="mb-3">
                          <div className="flex flex-wrap gap-1">
                            {item.dietary_info.slice(0, 2).map((info, index) => (
                              <span key={`${item._id}-diet-${index}`} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                                {info.replace('_', ' ')}
                              </span>
                            ))}
                            {item.dietary_info.length > 2 && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                                +{item.dietary_info.length - 2} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xl font-bold text-green-600">
                          ${formatPrice(item.price)}
                        </span>
                        {item.provider_id?.average_rating && (
                          <div className="flex items-center">
                            <StarIcon className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="text-sm font-medium text-gray-700 ml-1">
                              {item.provider_id.average_rating.toFixed(1)}
                            </span>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => addToCart(item, 'food_item')}
                        disabled={!item.is_available}
                        className={`w-full px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${item.is_available
                          ? 'bg-green-500 text-white hover:bg-green-600'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          }`}
                      >
                        <PlusIcon className="w-4 h-4" />
                        {item.is_available ? 'Book Now' : 'Unavailable'}
                      </button>
                    </div>
                  </div>
                ))
              )
            )}
          </div>
        )}
      </div>

      {/* Floating Cart Button */}
      {user && cartCount > 0 && (
        <div className="fixed bottom-6 right-6 z-50">
          <button
            onClick={proceedToCheckout}
            className="bg-orange-500 text-white p-4 rounded-full shadow-lg hover:bg-orange-600 transition-colors flex items-center space-x-2"
          >
            <ShoppingCartIcon className="w-6 h-6" />
            <span className="bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
              {cartCount}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

export default FoodBrowsePage;
