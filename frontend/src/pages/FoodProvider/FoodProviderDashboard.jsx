import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { foodBookingAPI, foodProviderAPI } from '../../services/api';
import { getDashboardImage, getCategoryIcon } from '../../utils/imageUtils';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  SparklesIcon,
  BuildingStorefrontIcon
} from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

const FoodProviderDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [showPackageForm, setShowPackageForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [editingPackage, setEditingPackage] = useState(null);

  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    confirmedOrders: 0,
    completedOrders: 0,
    totalRevenue: 0
  });

  const [menuFormData, setMenuFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    ingredients: '',
    dietary_info: '',
    is_available: true
  });

  const [packageFormData, setPackageFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    items: '',
    serves: '',
    preparation_time: '',
    is_available: true,
    image_url: ''
  });

  // Dummy packages data
  const dummyPackages = [
    {
      _id: '1',
      name: 'Family Feast Package',
      description: 'Perfect for family gatherings with a variety of dishes',
      price: 89.99,
      category: 'Family',
      items: ['Grilled Chicken', 'Rice Pilaf', 'Garden Salad', 'Garlic Bread', 'Chocolate Cake'],
      serves: 4,
      preparation_time: 45,
      is_available: true,
      image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500'
    },
    {
      _id: '2',
      name: 'Romantic Dinner Package',
      description: 'Intimate dinner for two with candlelit ambiance',
      price: 65.99,
      category: 'Romantic',
      items: ['Lobster Tail', 'Filet Mignon', 'Caesar Salad', 'Red Wine', 'Tiramisu'],
      serves: 2,
      preparation_time: 60,
      is_available: true,
      image_url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=500'
    },
    {
      _id: '3',
      name: 'Office Lunch Package',
      description: 'Quick and healthy lunch option for busy professionals',
      price: 25.99,
      category: 'Business',
      items: ['Grilled Salmon', 'Quinoa Bowl', 'Mixed Greens', 'Fruit Cup'],
      serves: 1,
      preparation_time: 20,
      is_available: false,
      image_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=500'
    },
    {
      _id: '4',
      name: 'Party Platter Package',
      description: 'Great for parties and celebrations with finger foods',
      price: 149.99,
      category: 'Party',
      items: ['Mini Sandwiches', 'Chicken Wings', 'Vegetable Platter', 'Cheese Board', 'Cookies'],
      serves: 8,
      preparation_time: 90,
      is_available: true,
      image_url: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=500'
    }
  ];

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    } else if (activeTab === 'menu') {
      fetchMenuItems();
    } else if (activeTab === 'packages') {
      fetchPackages();
    }
  }, [activeTab, selectedStatus]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};
      const response = await foodBookingAPI.getProviderBookings(params);

      if (response.success) {
        setOrders(response.data.bookings);
        calculateStats(response.data.bookings);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      alert('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const response = await foodProviderAPI.getAllMenuItems();
      if (response.success) {
        setMenuItems(response.data.items || []);
      }
    } catch (error) {
      console.error('Error fetching menu items:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPackages = async () => {
    try {
      setLoading(true);
      // For now, using dummy data
      const response = await foodProviderAPI.getAllMealPackages();
      // const response = await api.get('/food-provider/package/all', {
      //   params: { provider_id: provider._id }
      // });

      if (response.success) {
        setPackages(response.data.packages || []);
      }

    } catch (error) {
      console.error('Error fetching packages:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (ordersList) => {
    const stats = {
      totalOrders: ordersList.length,
      pendingOrders: ordersList.filter(o => o.status === 'pending').length,
      confirmedOrders: ordersList.filter(o => o.status === 'confirmed').length,
      completedOrders: ordersList.filter(o => o.status === 'completed').length,
      totalRevenue: ordersList
        .filter(o => ['confirmed', 'completed', 'delivered'].includes(o.status))
        .reduce((sum, o) => sum + (o.total_amount || 0), 0)
    };
    setStats(stats);
  };

  const handleAcceptOrder = async (orderId) => {
    if (!confirm('Accept this order?')) return;

    try {
      const response = await foodBookingAPI.updateStatus(orderId, {
        status: 'confirmed',
        provider_response: 'Order confirmed! We will start preparing it soon.',
        estimated_preparation_time: 30
      });

      if (response.success) {
        alert('Order accepted successfully!');
        fetchOrders();
      }
    } catch (error) {
      console.error('Error accepting order:', error);
      alert('Failed to accept order');
    }
  };

  const handleRejectOrder = async (orderId) => {
    const reason = prompt('Please enter reason for rejection:');
    if (!reason) return;

    try {
      const response = await foodBookingAPI.updateStatus(orderId, {
        status: 'rejected',
        provider_response: reason
      });

      if (response.success) {
        alert('Order rejected');
        fetchOrders();
      }
    } catch (error) {
      console.error('Error rejecting order:', error);
      alert('Failed to reject order');
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const response = await foodBookingAPI.updateStatus(orderId, {
        status: newStatus,
        provider_response: `Order status updated to ${newStatus}`
      });

      if (response.success) {
        alert(`Order ${newStatus}!`);
        fetchOrders();
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const viewOrderDetails = async (orderId) => {
    try {
      const response = await foodBookingAPI.getBookingDetails(orderId);
      if (response.success) {
        setSelectedOrder(response.data.booking);
        setShowOrderDetails(true);
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
      alert('Failed to load order details');
    }
  };

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    try {
      const itemData = {
        ...menuFormData,
        price: parseFloat(menuFormData.price),
        ingredients: menuFormData.ingredients.split(',').map(i => i.trim()),
        dietary_info: menuFormData.dietary_info.split(',').map(i => i.trim()).filter(i => i)
      };

      const response = await foodProviderAPI.createMenuItem(itemData);
      if (response.success) {
        alert('Menu item added successfully!');
        setShowMenuForm(false);
        resetMenuForm();
        fetchMenuItems();
      }
    } catch (error) {
      console.error('Error adding menu item:', error);
      alert('Failed to add menu item');
    }
  };

  const handleEditMenuItem = async (e) => {
    e.preventDefault();
    try {
      const itemData = {
        ...menuFormData,
        price: parseFloat(menuFormData.price),
        ingredients: menuFormData.ingredients.split(',').map(i => i.trim()),
        dietary_info: menuFormData.dietary_info.split(',').map(i => i.trim()).filter(i => i)
      };

      const response = await foodProviderAPI.updateMenuItem(editingItem._id, itemData);
      if (response.success) {
        alert('Menu item updated successfully!');
        setShowMenuForm(false);
        setEditingItem(null);
        resetMenuForm();
        fetchMenuItems();
      }
    } catch (error) {
      console.error('Error updating menu item:', error);
      alert('Failed to update menu item');
    }
  };

  const handleDeleteMenuItem = async (itemId) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    try {
      const response = await foodProviderAPI.deleteMenuItem(itemId);
      if (response.success) {
        alert('Menu item deleted successfully!');
        fetchMenuItems();
      }
    } catch (error) {
      console.error('Error deleting menu item:', error);
      alert('Failed to delete menu item');
    }
  };

  const handleAddPackage = async (e) => {
    e.preventDefault();
    try {
      const packageData = {
        ...packageFormData,
        _id: Date.now().toString(),
        price: parseFloat(packageFormData.price),
        serves: parseInt(packageFormData.serves),
        preparation_time: parseInt(packageFormData.preparation_time),
        items: packageFormData.items.split(',').map(i => i.trim())
      };

      setPackages(prev => [...prev, packageData]);
      alert('Package added successfully!');
      setShowPackageForm(false);
      resetPackageForm();
    } catch (error) {
      console.error('Error adding package:', error);
      alert('Failed to add package');
    }
  };

  const handleEditPackage = async (e) => {
    e.preventDefault();
    try {
      const packageData = {
        ...packageFormData,
        price: parseFloat(packageFormData.price),
        serves: parseInt(packageFormData.serves),
        preparation_time: parseInt(packageFormData.preparation_time),
        items: packageFormData.items.split(',').map(i => i.trim())
      };

      setPackages(prev => prev.map(pkg =>
        pkg._id === editingPackage._id ? { ...pkg, ...packageData } : pkg
      ));
      alert('Package updated successfully!');
      setShowPackageForm(false);
      setEditingPackage(null);
      resetPackageForm();
    } catch (error) {
      console.error('Error updating package:', error);
      alert('Failed to update package');
    }
  };

  const handleDeletePackage = async (packageId) => {
    if (!confirm('Are you sure you want to delete this package?')) return;

    try {
      setPackages(prev => prev.filter(pkg => pkg._id !== packageId));
      alert('Package deleted successfully!');
    } catch (error) {
      console.error('Error deleting package:', error);
      alert('Failed to delete package');
    }
  };

  const startEdit = (item) => {
    setEditingItem(item);
    setMenuFormData({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      ingredients: item.ingredients?.join(', ') || '',
      dietary_info: item.dietary_info?.join(', ') || '',
      is_available: item.is_available
    });
    setShowMenuForm(true);
  };

  const startEditPackage = (pkg) => {
    setEditingPackage(pkg);
    setPackageFormData({
      name: pkg.name,
      description: pkg.description,
      price: pkg.price,
      category: pkg.category,
      items: pkg.items?.join(', ') || '',
      serves: pkg.serves,
      preparation_time: pkg.preparation_time,
      is_available: pkg.is_available,
      image_url: pkg.image_url || ''
    });
    setShowPackageForm(true);
  };

  const resetMenuForm = () => {
    setMenuFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      ingredients: '',
      dietary_info: '',
      is_available: true
    });
    setEditingItem(null);
  };

  const resetPackageForm = () => {
    setPackageFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      items: '',
      serves: '',
      preparation_time: '',
      is_available: true,
      image_url: ''
    });
    setEditingPackage(null);
  };

  const getStatusBadgeClass = (status) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
    switch (status) {
      case 'pending':
        return `${baseClass} bg-yellow-100 text-yellow-800`;
      case 'confirmed':
      case 'preparing':
        return `${baseClass} bg-blue-100 text-blue-800`;
      case 'ready':
      case 'out_for_delivery':
        return `${baseClass} bg-purple-100 text-purple-800`;
      case 'delivered':
      case 'completed':
        return `${baseClass} bg-green-100 text-green-800`;
      case 'cancelled':
      case 'rejected':
        return `${baseClass} bg-red-100 text-red-800`;
      default:
        return `${baseClass} bg-gray-100 text-gray-800`;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredOrders = orders.filter(order =>
    order.tourist_id?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.contact_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredMenuItems = menuItems.filter(item =>
    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPackages = packages.filter(pkg =>
    pkg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pkg.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard-container">
      {/* Hero Header */}
      <div className="relative mb-8 overflow-hidden rounded-2xl">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${getDashboardImage('food_provider')})`
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70"></div>
        </div>

        <div className="relative p-8 md:p-12 text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div className="mb-6 md:mb-0">
              <div className="inline-flex items-center px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium mb-4">
                <SparklesIcon className="w-4 h-4 mr-2" />
                Welcome back, {user?.business_name || user?.name || 'Chef'}!
              </div>
              <h1 className="heading-primary text-white mb-2">Food Provider Dashboard</h1>
              <p className="text-xl opacity-90">Manage your restaurant, orders, and menu items</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
                <BuildingStorefrontIcon className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="stats-card group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-small text-gray-600 mb-2 font-medium">Total Orders</p>
              <p className="text-3xl font-bold text-gray-900 mb-1">{stats.totalOrders}</p>
              <p className="text-xs text-blue-600 font-medium">All time</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
              <ChartBarIcon className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.pendingOrders}</p>
            </div>
            <ClockIcon className="w-12 h-12 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Confirmed</p>
              <p className="text-3xl font-bold text-green-600">{stats.confirmedOrders}</p>
            </div>
            <CheckCircleIcon className="w-12 h-12 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Completed</p>
              <p className="text-3xl font-bold text-blue-600">{stats.completedOrders}</p>
            </div>
            <CheckCircleIcon className="w-12 h-12 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Revenue</p>
              <p className="text-2xl font-bold text-orange-600">${stats.totalRevenue.toFixed(2)}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'orders'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              Orders
            </button>
            <button
              onClick={() => setActiveTab('menu')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'menu'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              Menu Management
            </button>
            <button
              onClick={() => setActiveTab('packages')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'packages'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              Packages
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'analytics'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              Analytics
            </button>
          </nav>
        </div>
      </div>

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {/* Search and Filters */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by customer name, order number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto">
                {['all', 'pending', 'confirmed', 'preparing', 'ready', 'delivered', 'completed'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setSelectedStatus(status)}
                    className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${selectedStatus === status
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                          No orders found
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => (
                        <tr key={order._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {order.order_number}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {order.tourist_id?.name || order.contact_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {order.contact_phone}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(order.booking_date)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {order.service_type}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                            ${order.total_amount?.toFixed(2) || '0.00'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={getStatusBadgeClass(order.status)}>
                              {order.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => viewOrderDetails(order._id)}
                                className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                                title="View Details"
                              >
                                <EyeIcon className="w-5 h-5" />
                              </button>
                              {order.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => handleAcceptOrder(order._id)}
                                    className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-lg"
                                    title="Accept"
                                  >
                                    <CheckCircleIcon className="w-5 h-5" />
                                  </button>
                                  <button
                                    onClick={() => handleRejectOrder(order._id)}
                                    className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                                    title="Reject"
                                  >
                                    <XCircleIcon className="w-5 h-5" />
                                  </button>
                                </>
                              )}
                              {order.status === 'confirmed' && (
                                <button
                                  onClick={() => handleUpdateStatus(order._id, 'preparing')}
                                  className="px-3 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600"
                                >
                                  Start Preparing
                                </button>
                              )}
                              {order.status === 'preparing' && (
                                <button
                                  onClick={() => handleUpdateStatus(order._id, 'ready')}
                                  className="px-3 py-1 bg-purple-500 text-white text-xs rounded-lg hover:bg-purple-600"
                                >
                                  Mark Ready
                                </button>
                              )}
                              {order.status === 'ready' && order.service_type === 'delivery' && (
                                <button
                                  onClick={() => handleUpdateStatus(order._id, 'out_for_delivery')}
                                  className="px-3 py-1 bg-indigo-500 text-white text-xs rounded-lg hover:bg-indigo-600"
                                >
                                  Out for Delivery
                                </button>
                              )}
                              {(order.status === 'out_for_delivery' || (order.status === 'ready' && order.service_type !== 'delivery')) && (
                                <button
                                  onClick={() => handleUpdateStatus(order._id, 'delivered')}
                                  className="px-3 py-1 bg-green-500 text-white text-xs rounded-lg hover:bg-green-600"
                                >
                                  Mark Delivered
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Menu Management Tab */}
      {activeTab === 'menu' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg"
              />
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            </div>
            <button
              onClick={() => navigate('/food-provider/menu/add')}
              className="ml-4 px-4 py-2 bg-orange-500 text-white rounded-lg flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Add Menu Item
            </button>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredMenuItems.map((item) => (
                  <tr key={item._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {item.image_url && (
                          <img 
                            src={item.image_url} 
                            alt={item.name}
                            className="w-10 h-10 rounded-full object-cover mr-3"
                            onError={(e) => e.target.src = '/placeholder-food.jpg'}
                          />
                        )}
                        <div>
                          <div className="text-sm font-medium text-gray-900">{item.name}</div>
                          <div className="text-sm text-gray-500">{item.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${parseFloat(item.price.$numberDecimal || item.price).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${item.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {item.is_available ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => navigate(`/food-provider/menu/edit/${item._id}`)}
                        className="text-blue-600 hover:text-blue-900 mx-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteMenuItem(item._id)}
                        className="text-red-600 hover:text-red-900 mx-2"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Packages Tab */}
      {activeTab === 'packages' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">Food Packages</h2>
            <button
              onClick={() => {
                resetPackageForm();
                setShowPackageForm(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
            >
              <PlusIcon className="w-5 h-5" />
              Add Package
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search packages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* Packages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-3 flex justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : filteredPackages.length === 0 ? (
              <div className="col-span-3 text-center py-12 text-gray-500">
                No packages found. Add your first package!
              </div>
            ) : (
              filteredPackages.map((pkg) => (
                <div key={pkg._id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                  {pkg.image_url && (
                    <img
                      src={pkg.image_url}
                      alt={pkg.name}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">{pkg.name}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${pkg.is_available
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                        }`}>
                        {pkg.is_available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{pkg.description}</p>

                    <div className="mb-3 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Category:</span>
                        <span className="font-medium">{pkg.category}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Serves:</span>
                        <span className="font-medium">{pkg.serves} people</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Prep Time:</span>
                        <span className="font-medium">{pkg.preparation_time} mins</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-xs text-gray-500 mb-1">Includes:</p>
                      <div className="flex flex-wrap gap-1">
                        {pkg.items?.slice(0, 3).map((item, index) => (
                          <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {item}
                          </span>
                        ))}
                        {pkg.items?.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            +{pkg.items.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-2xl font-bold text-orange-600 mb-4">
                      ${parseFloat(pkg.price).toFixed(2)}
                    </p>

                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditPackage(pkg)}
                        className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2"
                      >
                        <PencilIcon className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeletePackage(pkg._id)}
                        className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center justify-center gap-2"
                      >
                        <TrashIcon className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold mb-6">Order Analytics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Order Status Distribution</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Pending:</span>
                  <span className="font-semibold">{stats.pendingOrders}</span>
                </div>
                <div className="flex justify-between">
                  <span>Confirmed:</span>
                  <span className="font-semibold">{stats.confirmedOrders}</span>
                </div>
                <div className="flex justify-between">
                  <span>Completed:</span>
                  <span className="font-semibold">{stats.completedOrders}</span>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Revenue</h3>
              <p className="text-4xl font-bold text-orange-600">${stats.totalRevenue.toFixed(2)}</p>
              <p className="text-sm text-gray-600 mt-2">Total revenue from all orders</p>
            </div>
          </div>
        </div>
      )}

      {/* Menu Item Form Modal */}
      {showMenuForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-2xl font-bold mb-6">
              {editingItem ? 'Edit' : 'Add'} Menu Item
            </h2>

            <form onSubmit={editingItem ? handleEditMenuItem : handleAddMenuItem} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Item Name *</label>
                <input
                  type="text"
                  value={menuFormData.name}
                  onChange={(e) => setMenuFormData({ ...menuFormData, name: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description *</label>
                <textarea
                  value={menuFormData.description}
                  onChange={(e) => setMenuFormData({ ...menuFormData, description: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                  rows="3"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={menuFormData.price}
                    onChange={(e) => setMenuFormData({ ...menuFormData, price: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Category *</label>
                  <input
                    type="text"
                    value={menuFormData.category}
                    onChange={(e) => setMenuFormData({ ...menuFormData, category: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                    placeholder="e.g., Appetizer, Main Course"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Item Image *</label>
                <input
                  type="text"
                  value={menuFormData.image_url}
                  onChange={(e) => setMenuFormData({ ...menuFormData, image_url: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Ingredients (comma separated)</label>
                <input
                  type="text"
                  value={menuFormData.ingredients}
                  onChange={(e) => setMenuFormData({ ...menuFormData, ingredients: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., Tomato, Cheese, Basil"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Dietary Info (comma separated)</label>
                <input
                  type="text"
                  value={menuFormData.dietary_info}
                  onChange={(e) => setMenuFormData({ ...menuFormData, dietary_info: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., Vegetarian, Gluten-free"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_available"
                  checked={menuFormData.is_available}
                  onChange={(e) => setMenuFormData({ ...menuFormData, is_available: e.target.checked })}
                  className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500"
                />
                <label htmlFor="is_available" className="text-sm font-medium">
                  Item is available
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowMenuForm(false);
                    resetMenuForm();
                  }}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                >
                  {editingItem ? 'Update' : 'Add'} Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Package Form Modal */}
      {showPackageForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-2xl font-bold mb-6">
              {editingPackage ? 'Edit' : 'Add'} Package
            </h2>

            <form onSubmit={editingPackage ? handleEditPackage : handleAddPackage} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Package Name *</label>
                <input
                  type="text"
                  value={packageFormData.name}
                  onChange={(e) => setPackageFormData({ ...packageFormData, name: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description *</label>
                <textarea
                  value={packageFormData.description}
                  onChange={(e) => setPackageFormData({ ...packageFormData, description: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                  rows="3"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={packageFormData.price}
                    onChange={(e) => setPackageFormData({ ...packageFormData, price: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Category *</label>
                  <input
                    type="text"
                    value={packageFormData.category}
                    onChange={(e) => setPackageFormData({ ...packageFormData, category: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                    placeholder="e.g., Family, Romantic, Business"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Serves (people) *</label>
                  <input
                    type="number"
                    value={packageFormData.serves}
                    onChange={(e) => setPackageFormData({ ...packageFormData, serves: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Preparation Time (mins) *</label>
                  <input
                    type="number"
                    value={packageFormData.preparation_time}
                    onChange={(e) => setPackageFormData({ ...packageFormData, preparation_time: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Package Items (comma separated) *</label>
                <input
                  type="text"
                  value={packageFormData.items}
                  onChange={(e) => setPackageFormData({ ...packageFormData, items: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., Grilled Chicken, Rice, Salad, Dessert"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Image URL</label>
                <input
                  type="url"
                  value={packageFormData.image_url}
                  onChange={(e) => setPackageFormData({ ...packageFormData, image_url: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="package_is_available"
                  checked={packageFormData.is_available}
                  onChange={(e) => setPackageFormData({ ...packageFormData, is_available: e.target.checked })}
                  className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500"
                />
                <label htmlFor="package_is_available" className="text-sm font-medium">
                  Package is available
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowPackageForm(false);
                    resetPackageForm();
                  }}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                >
                  {editingPackage ? 'Update' : 'Add'} Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {showOrderDetails && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Order Details</h2>
              <button
                onClick={() => setShowOrderDetails(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Order Number</label>
                  <p className="text-lg font-semibold text-gray-900">{selectedOrder.order_number}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <p><span className={getStatusBadgeClass(selectedOrder.status)}>{selectedOrder.status}</span></p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Customer Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Name</label>
                    <p className="text-gray-900">{selectedOrder.contact_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Phone</label>
                    <p className="text-gray-900">{selectedOrder.contact_phone}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-500">Delivery Address</label>
                    <p className="text-gray-900">{selectedOrder.delivery_address?.full_address || 'N/A'}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Order Items</h3>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                        {item.special_instructions && (
                          <p className="text-xs text-gray-500 mt-1">Note: {item.special_instructions}</p>
                        )}
                      </div>
                      <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Payment Summary</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span>Subtotal</span>
                    <span className="font-semibold">${selectedOrder.subtotal?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span>Delivery Fee</span>
                    <span className="font-semibold">${selectedOrder.delivery_fee?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span>Tax</span>
                    <span className="font-semibold">${selectedOrder.tax?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t">
                    <span className="text-lg font-semibold">Total</span>
                    <span className="text-lg font-bold text-orange-600">${selectedOrder.total_amount?.toFixed(2) || '0.00'}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => setShowOrderDetails(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>
                {selectedOrder.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        handleAcceptOrder(selectedOrder._id);
                        setShowOrderDetails(false);
                      }}
                      className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                    >
                      Accept Order
                    </button>
                    <button
                      onClick={() => {
                        handleRejectOrder(selectedOrder._id);
                        setShowOrderDetails(false);
                      }}
                      className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                    >
                      Reject Order
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodProviderDashboard;


















































































