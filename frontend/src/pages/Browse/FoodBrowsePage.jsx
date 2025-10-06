// ============================================================================
// IMPORT SECTION
// ============================================================================
// React core and routing
import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// Context and services
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

// Heroicons for UI elements
import {
  MagnifyingGlassIcon,  // Search icon
  FunnelIcon,           // Filter icon
  StarIcon,             // Rating star icon
  MapPinIcon,           // Location icon
  UserGroupIcon,        // People/capacity icon
  PlusIcon,             // Add to cart icon
  XMarkIcon             // Close/remove icon
} from '@heroicons/react/24/outline';

// ============================================================================
// FOOD BROWSE PAGE COMPONENT
// ============================================================================
/**
 * FoodBrowsePage Component
 * 
 * Browse food packages and individual menu items from food providers.
 * Features:
 * - Dual view: Packages and Individual Items
 * - Search and advanced filtering
 * - Cart integration
 * - Price and dietary filtering
 * - Item details modal
 * 
 * @component
 */
const FoodBrowsePage = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  // Data states
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('packages');    // 'packages' or 'items'
  const [packages, setPackages] = useState([]);              // Food packages
  const [menuItems, setMenuItems] = useState([]);            // Individual menu items
  const [cartCount, setCartCount] = useState(0);             // Cart item count
  
  // UI states
  const [showFilters, setShowFilters] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [filters, setFilters] = useState({
    search_query: '',
    category: '',
    min_price: '',
    max_price: '',
    dietary_info: '',
    is_available: true
  });

  // ============================================================================
  // LIFECYCLE HOOKS
  // ============================================================================
  
  /**
   * Fetch food data and cart count when component mounts or dependencies change
   */
  useEffect(() => {
    fetchFoodData();
    if (user) {
      fetchCartCount();
    }
  }, [activeTab, filters, user]);

  // ============================================================================
  // API FUNCTIONS
  // ============================================================================
  
  /**
   * Fetches food packages and menu items from backend API
   * Handles both data types and provides fallback for empty responses
   */
  const fetchFoodData = async () => {
    try {
      setLoading(true);
      const [packagesResponse, menuItemsResponse] = await Promise.all([
        // Use correct public endpoints
        api.get('/public/food/packages'),
        // Fix: Remove the duplicate /api/v1/ prefix
        api.get('/food-provider/menu/all', { params: { is_available: true } })
      ]);

      console.log('Food packages response:', packagesResponse);

      // Handle packages response - API returns data.packages
      if (packagesResponse.success && packagesResponse.data) {
        const packagesData = packagesResponse.data.packages || packagesResponse.data || [];

        // Check if packagesData is empty and provide sample data if needed
        if (Array.isArray(packagesData) && packagesData.length === 0) {
          console.log('No packages found in API response, using sample data');
          // Sample data when API returns empty array
          const samplePackages = [
            {
              _id: 'sample1',
              name: "Family Feast Package",
              description: "Perfect for family gatherings with a variety of dishes",
              price: 89.99,
              image_url: "https://source.unsplash.com/random/300x200/?food,feast",
              category: "family_meal",
              is_available: true,
              is_featured: true,
              serves: 4,
              items_count: 5,
              service_type: 'food_package'
            },
            {
              _id: 'sample2',
              name: "Date Night Special",
              description: "Romantic dinner for two with appetizers, main courses and dessert",
              price: 59.99,
              image_url: "https://source.unsplash.com/random/300x200/?romantic,dinner",
              category: "date_night",
              is_available: true,
              is_featured: true,
              serves: 2,
              items_count: 3,
              service_type: 'food_package'
            },
            {
              _id: 'sample3',
              name: "Breakfast Bundle",
              description: "Start your day with our signature breakfast items",
              price: 34.99,
              image_url: "https://source.unsplash.com/random/300x200/?breakfast",
              category: "breakfast",
              is_available: true,
              is_featured: true,
              serves: 2,
              items_count: 4,
              service_type: 'food_package'
            }
          ];
          setPackages(samplePackages);
        } else {
          // Process actual API data
          setPackages(packagesData.map(pkg => ({
            ...pkg,
            item_type: 'package',
            service_type: 'food_package'
          })));
        }
      } else {
        console.error('Failed to fetch food packages:', packagesResponse?.message);
        setPackages([]);
      }

      // Handle menu items response - API returns data.menuItems
      if (menuItemsResponse.success && menuItemsResponse.data) {
        const menuItemsData = menuItemsResponse.data.menuItems || menuItemsResponse.data;
        setMenuItems(menuItemsData.map(item => ({
          ...item,
          item_type: 'menu_item',
          service_type: 'food_menu'
        })));
      } else {
        console.error('Failed to fetch menu items:', menuItemsResponse?.message);
        setMenuItems([]);
      }
    } catch (error) {
      console.error('Error fetching food data:', error);
      toast.error('Failed to load food items. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Apply filters to packages or menu items
  // ============================================================================
  // FILTER FUNCTIONS
  // ============================================================================
  
  /**
   * Applies all active filters to items list
   * @param {Array} items - Items to filter
   * @param {String} type - Type of items ('packages' or 'menu_items')
   * @returns {Array} Filtered items
   */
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

  /**
   * Fetches current cart item count from backend
   * Used to display cart badge
   */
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

  /**
   * Updates a specific filter value
   * @param {String} key - Filter key to update
   * @param {any} value - New filter value
   */
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // ============================================================================
  // CART FUNCTIONS
  // ============================================================================
  
  /**
   * Adds an item to the shopping cart
   * @param {Object} item - Food item or package to add
   * @param {String} type - Type: 'package' or 'food_item'
   */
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

  /**
   * Navigates to cart/checkout page
   */
  const proceedToCheckout = () => {
    navigate('/cart');
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================
  
  /**
   * Extracts and converts item price from various formats
   * @param {Object} item - Item with price property
   * @returns {Number} Price as number
   */
  const getItemPrice = (item) => {
    const price = item?.price ?? item?.total_price;
    if (price && typeof price === 'object' && price.$numberDecimal) {
      return parseFloat(price.$numberDecimal);
    }
    if (typeof price === 'number') return price;
    return parseFloat(price || 0);
  };

  /**
   * Formats price for display (2 decimal places)
   * @param {Number|Object} price - Price value or price object
   * @returns {String} Formatted price string
   */
  const formatPrice = (price) => {
    if (price && typeof price === 'object' && price.$numberDecimal) {
      return parseFloat(price.$numberDecimal).toFixed(2);
    }
    return (typeof price === 'number' ? price : parseFloat(price || 0)).toFixed(2);
  };

  /**
   * Resets all filters to default values
   */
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

  /**
   * Fetches and displays detailed information for an item
   * @param {Object} item - Item to view details for
   */
  const viewItemDetails = async (item) => {
    try {
      setDetailsLoading(true);
      setShowDetailsModal(true);

      // Determine if it's a package or menu item
      const isPackage = item.item_type === 'package' || item.service_type === 'food_package';

      // Make API request based on item type
      let response;
      if (isPackage) {
        response = await api.get(`/public/food/packages/${item._id}`);
      } else {
        response = await api.get(`/public/food/menu-items/${item._id}`);
      }

      if (response.success) {
        // Set the selected item with detailed data
        setSelectedItem({
          ...item,
          ...response.data
        });
      } else {
        console.error('Failed to fetch item details:', response.message);
        toast.error('Failed to load item details');
      }
    } catch (error) {
      console.error('Error fetching item details:', error);
      toast.error('Error loading item details');
    } finally {
      setDetailsLoading(false);
    }
  };

  // ============================================================================
  // UI RENDERING
  // ============================================================================
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* ========================================
          HERO HEADER SECTION
          Statistics and page title
      ======================================== */}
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
        {/* ========================================
            CART SUMMARY BAR
            Shows current cart items
        ======================================== */}
        {user && cartCount > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <UserGroupIcon className="w-6 h-6 text-orange-600" />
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

        {/* ========================================
            TABS AND FILTERS SECTION
            Toggle between packages and items
        ======================================== */}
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

        {/* ========================================
            CONTENT GRID
            Displays packages or menu items
        ======================================== */}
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

                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/item/${item._id}`)}
                          className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => addToCart(item, 'food_item')}
                          disabled={!item.is_available}
                          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1 ${item.is_available
                            ? 'bg-green-500 text-white hover:bg-green-600'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                        >
                          <PlusIcon className="w-4 h-4" />
                          {item.is_available ? 'Book Now' : 'Unavailable'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )
            )}
          </div>
        )}
      </div>

      {/* ========================================
          FLOATING CART BUTTON
          Quick access to cart
      ======================================== */}
      {user && cartCount > 0 && (
        <div className="fixed bottom-6 right-6 z-50">
          <button
            onClick={proceedToCheckout}
            className="bg-orange-500 text-white p-4 rounded-full shadow-lg hover:bg-orange-600 transition-colors flex items-center space-x-2"
          >
            <UserGroupIcon className="w-6 h-6" />
            <span className="bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
              {cartCount}
            </span>
          </button>
        </div>
      )}

      {/* ========================================
          ITEM DETAILS MODAL
          Shows full item/package details
      ======================================== */}
      {showDetailsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto">
            {detailsLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : selectedItem ? (
              <>
                <div className="flex justify-between items-start mb-6">
                  <h2 className="text-2xl font-bold">{selectedItem.name}</h2>
                  <button
                    onClick={() => setShowDetailsModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>

                <div className="h-48 bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center relative rounded-lg mb-6">
                  {selectedItem.image_url ? (
                    <img
                      src={selectedItem.image_url}
                      alt={selectedItem.name}
                      className="w-full h-full object-cover rounded-lg"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://via.placeholder.com/400x200?text=Food+Image";
                      }}
                    />
                  ) : (
                    <span className="text-6xl">
                      {selectedItem.item_type === 'package' || selectedItem.service_type === 'food_package' ? '🍽️' : '🍲'}
                    </span>
                  )}
                </div>

                <div className="space-y-4">
                  <p className="text-gray-700">{selectedItem.description}</p>

                  {/* Price and availability */}
                  <div className="flex justify-between items-center border-t border-b py-4">
                    <div>
                      <span className="text-2xl font-bold text-orange-600">
                        ${formatPrice(getItemPrice(selectedItem))}
                      </span>
                      {selectedItem.serves && (
                        <span className="text-sm text-gray-500 ml-2">
                          Serves {selectedItem.serves}
                        </span>
                      )}
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${selectedItem.is_available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {selectedItem.is_available ? 'Available' : 'Unavailable'}
                    </span>
                  </div>

                  {/* Category and details */}
                  {selectedItem.category && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">Category</h3>
                      <p className="text-gray-900 capitalize">{selectedItem.category.replace('_', ' ')}</p>
                    </div>
                  )}

                  {/* Dietary information */}
                  {selectedItem.dietary_info && selectedItem.dietary_info.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">Dietary Information</h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedItem.dietary_info.map((info, index) => (
                          <span key={index} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                            {info.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Ingredients */}
                  {selectedItem.ingredients && selectedItem.ingredients.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">Ingredients</h3>
                      <p className="text-gray-700">{selectedItem.ingredients.join(', ')}</p>
                    </div>
                  )}

                  {/* Package items */}
                  {selectedItem.items && selectedItem.items.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-2">Package Contents</h3>
                      <ul className="list-disc list-inside space-y-1">
                        {selectedItem.items.map((item, index) => (
                          <li key={index} className="text-gray-700">
                            {item.name || item.item_name || `Item ${index + 1}`}
                            {item.quantity && item.quantity > 1 ? ` (x${item.quantity})` : ''}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Provider info */}
                  {selectedItem.provider_id && (
                    <div className="border-t pt-4 mt-4">
                      <h3 className="text-sm font-medium text-gray-500 mb-2">Provider</h3>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                          <span className="text-orange-600 font-bold">
                            {selectedItem.provider_id.name?.charAt(0).toUpperCase() || 'P'}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{selectedItem.provider_id.name}</p>
                          {selectedItem.provider_id.average_rating && (
                            <div className="flex items-center">
                              <StarIcon className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              <span className="text-sm ml-1">{selectedItem.provider_id.average_rating.toFixed(1)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex gap-4 pt-4 mt-2">
                    <button
                      onClick={() => setShowDetailsModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                      Close
                    </button>
                    <button
                      onClick={() => {
                        addToCart(selectedItem, selectedItem.item_type === 'package' ? 'package' : 'food_item');
                        setShowDetailsModal(false);
                      }}
                      disabled={!selectedItem.is_available}
                      className={`flex-1 px-4 py-2 rounded-lg ${selectedItem.is_available
                        ? 'bg-orange-500 text-white hover:bg-orange-600'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                    >
                      {selectedItem.is_available ? 'Add to Cart' : 'Unavailable'}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">Unable to load item details</p>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodBrowsePage;

