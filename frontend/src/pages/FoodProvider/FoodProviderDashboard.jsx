import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { foodBookingAPI, foodProviderAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import { getDashboardImage, getCategoryIcon } from '../../utils/imageUtils';
import GalleryManager from '../../components/Provider/GalleryManager';
import {
  uploadImage,
  validateImageFile,
  createImagePreview,
  revokeImagePreview
} from '../../utils/imageUpload';
 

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
  BuildingStorefrontIcon,
  PhotoIcon,
  CloudArrowUpIcon
} from '@heroicons/react/24/outline';
import ViewMenuItemModal from '../../components/Food/ViewMenuItemModal';
import ViewPackageModal from '../../components/Food/ViewPackageModal';

const FoodProviderDashboard = () => {

  const { user } = useContext(AuthContext);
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
  const [imageUpload, setImageUpload] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [viewingItem, setViewingItem] = useState(null);
  const [viewingPackage, setViewingPackage] = useState(null);
  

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
    image_url: '',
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

  // Image upload states for package form
  const [packageImageFile, setPackageImageFile] = useState(null);
  const [packageImagePreview, setPackageImagePreview] = useState('');
  const [packageUploading, setPackageUploading] = useState(false);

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
      console.log('Menu items response:', response);

      if (response.success) {
        // Extract menu items from correct data structure
        const items = response.data.menuItems || [];
        setMenuItems(Array.isArray(items) ? items : []);
        console.log('Setting menu items:', items);
      } else {
        console.error('Failed to fetch menu items:', response.message);
        setMenuItems([]);
      }
    } catch (error) {
      console.error('Error fetching menu items:', error);
      toast.error('Failed to load menu items');
      setMenuItems([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPackages = async () => {
    try {
      setLoading(true);
      // Replace dummy data with actual API call
      const response = await foodProviderAPI.getAllPackages();
      if (response.success) {
        setPackages(response.data || []);
      } else {
        console.error('Failed to fetch packages:', response.message);
        setPackages([]);
      }
    } catch (error) {
      console.error('Error fetching packages:', error);
      toast.error('Failed to load packages');
      setPackages([]);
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
        toast.success('Order accepted successfully!');
        fetchOrders();
      }
    } catch (error) {
      console.error('Error accepting order:', error);
      toast.error('Failed to accept order');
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
        toast.success('Order rejected');
        fetchOrders();
      }
    } catch (error) {
      console.error('Error rejecting order:', error);
      toast.error('Failed to reject order');
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const response = await foodBookingAPI.updateStatus(orderId, {
        status: newStatus,
        provider_response: `Order status updated to ${newStatus}`
      });

      if (response.success) {
        toast.success(`Order ${newStatus}!`);
        fetchOrders();
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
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
      toast.error('Failed to load order details');
    }
  };

  const handleImageUpload = async (file) => {
    if (!file) return '';

    const formData = new FormData();
    formData.append('service_image', file);

    try {
      setImageUploading(true);

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8085';
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${API_URL}/api/v1/upload/image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          toast.success('Image uploaded successfully!');
          return data.data.imageUrl;
        }
      }
      
      toast.error('Failed to upload image');
      return '';
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
      return '';
    } finally {
      setImageUploading(false);
    }
  };

  const handleViewMenuItem = async (itemId) => {
    try{
      setLoading(true);

      const response = await foodProviderAPI.getMenuItemById(itemId);

      if(response.success){
        setViewingItem(response.data.menuItem);
      }else{
        console.error('Failed to fetch menu item:', response.message);
        toast.error('Failed to load menu item details');
        setLoading(false);
      }
    }catch(error){
      console.error('Error fetching menu item details:', error);
      toast.error('Failed to load menu item details');
      setLoading(false);
    }finally{
      setLoading(false);
    }
  }

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      let imageUrl = menuFormData.image_url;
      if (imageUpload) {
        imageUrl = await handleImageUpload(imageUpload);
      }

      // Get provider ID from the authenticated user context
      const itemData = {
        name: menuFormData.name.trim(),
        description: menuFormData.description.trim(),
        price: parseFloat(menuFormData.price),
        category: menuFormData.category.trim(),
        ingredients: menuFormData.ingredients.split(',').map(i => i.trim()).filter(i => i),
        dietary_info: menuFormData.dietary_info.split(',').map(i => i.trim()).filter(i => i),
        image_url: imageUrl,
        is_available: menuFormData.is_available
      };

      const response = await foodProviderAPI.createMenuItem(itemData);

      if (response.success) {
        toast.success('Menu item added successfully!');
        setShowMenuForm(false);
        resetMenuForm();
        fetchMenuItems();
      } else {
        toast.error(response.message || 'Failed to add menu item');
      }
    } catch (error) {
      console.error('Error adding menu item:', error);
      toast.error(error.message || 'Failed to add menu item');
    } finally {
      setLoading(false);
    }
  };

  const handleEditMenuItem = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      let imageUrl = menuFormData.image_url;
      if (imageUpload) {
        imageUrl = await handleImageUpload(imageUpload);
      }

      // No need to manually add provider_id, the backend will extract it from the auth token
      const itemData = {
        name: menuFormData.name.trim(),
        description: menuFormData.description.trim(),
        price: parseFloat(menuFormData.price),
        category: menuFormData.category.trim(),
        ingredients: menuFormData.ingredients.split(',').map(i => i.trim()).filter(i => i),
        dietary_info: menuFormData.dietary_info.split(',').map(i => i.trim()).filter(i => i),
        image_url: imageUrl,
        is_available: menuFormData.is_available
      };

      const response = await foodProviderAPI.updateMenuItem(editingItem._id, itemData);

      if (response.success) {
        toast.success('Menu item updated successfully!');
        setShowMenuForm(false);
        setEditingItem(null);
        resetMenuForm();
        fetchMenuItems();
      } else {
        toast.error(response.message || 'Failed to update menu item');
      }
    } catch (error) {
      console.error('Error updating menu item:', error);
      toast.error(error.message || 'Failed to update menu item');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMenuItem = async (itemId, itemName) => {
    if (!window.confirm(`Are you sure you want to delete "${itemName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setLoading(true);
      const response = await foodProviderAPI.deleteMenuItem(itemId);

      if (response.success) {
        toast.success('Menu item deleted successfully!');
        fetchMenuItems();
      } else {
        toast.error(response.message || 'Failed to delete menu item');
      }
    } catch (error) {
      console.error('Error deleting menu item:', error);
      toast.error(error.message || 'Failed to delete menu item');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPackage = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      let imageUrl = packageFormData.image_url || '';
      
      // Upload image if there is one
      if (packageImageFile) {
        setPackageUploading(true);
        try {
          const result = await uploadImage(packageImageFile);
          if (result.success && result.data.url) {
            imageUrl = result.data.url;
          }
        } catch (error) {
          console.error('Error uploading image:', error);
          toast.error('Failed to upload image');
          setPackageUploading(false);
          setLoading(false);
          return;
        } finally {
          setPackageUploading(false);
        }
      }
      
      const packageData = {
        name: packageFormData.name.trim(),
        description: packageFormData.description.trim(),
        price: parseFloat(packageFormData.price),
        category: packageFormData.category.trim(),
        items: packageFormData.items.split(',').map(i => i.trim()).filter(i => i),
        serves: parseInt(packageFormData.serves),
        preparation_time: parseInt(packageFormData.preparation_time),
        is_available: packageFormData.is_available,
        image_url: imageUrl
      };

      const response = await foodProviderAPI.createPackage(packageData);

      if (response.success) {
        toast.success('Package added successfully!');
        setShowPackageForm(false);
        resetPackageForm();
        fetchPackages();
      } else {
        toast.error(response.message || 'Failed to add package');
      }
    } catch (error) {
      console.error('Error adding package:', error);
      toast.error(error.message || 'Failed to add package');
    } finally {
      setLoading(false);
    }
  };

  const handleEditPackage = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      let imageUrl = packageFormData.image_url || '';
      
      // Upload image if there is a new one
      if (packageImageFile) {
        setPackageUploading(true);
        try {
          const result = await uploadImage(packageImageFile);
          if (result.success && result.data.url) {
            imageUrl = result.data.url;
          }
        } catch (error) {
          console.error('Error uploading image:', error);
          toast.error('Failed to upload image');
          setPackageUploading(false);
          setLoading(false);
          return;
        } finally {
          setPackageUploading(false);
        }
      }
      
      const packageData = {
        name: packageFormData.name.trim(),
        description: packageFormData.description.trim(),
        price: parseFloat(packageFormData.price),
        category: packageFormData.category.trim(),
        items: packageFormData.items.split(',').map(i => i.trim()).filter(i => i),
        serves: parseInt(packageFormData.serves),
        preparation_time: parseInt(packageFormData.preparation_time),
        is_available: packageFormData.is_available,
        image_url: imageUrl
      };

      const response = await foodProviderAPI.updatePackage(editingPackage._id, packageData);

      if (response.success) {
        toast.success('Package updated successfully!');
        setShowPackageForm(false);
        setEditingPackage(null);
        resetPackageForm();
        fetchPackages();
      } else {
        toast.error(response.message || 'Failed to update package');
      }
    } catch (error) {
      console.error('Error updating package:', error);
      toast.error(error.message || 'Failed to update package');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePackage = async (packageId) => {
    if (!window.confirm('Are you sure you want to delete this package? This action cannot be undone.')) {
      return;
    }

    try {
      setLoading(true);
      const response = await foodProviderAPI.deletePackage(packageId);

      if (response.success) {
        toast.success('Package deleted successfully!');
        fetchPackages();
      } else {
        toast.error(response.message || 'Failed to delete package');
      }
    } catch (error) {
      console.error('Error deleting package:', error);
      toast.error(error.message || 'Failed to delete package');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (item) => {
    setEditingItem(item);
    setMenuFormData({
      name: item.name || '',
      description: item.description || '',
      price: item.price?.$numberDecimal ? parseFloat(item.price.$numberDecimal) : item.price || '',
      category: item.category || '',
      ingredients: Array.isArray(item.ingredients) ? item.ingredients.join(', ') : '',
      dietary_info: Array.isArray(item.dietary_info) ? item.dietary_info.join(', ') : '',
      image_url: item.image_url || '',
      is_available: item.is_available !== undefined ? item.is_available : true
    });
    setImageUpload(null);
    setShowMenuForm(true);
  };

  const viewMenuItemDetails = (item) => {
    setViewingItem(item);
    setMenuFormData({
      name: item.name || '',
      description: item.description || '',
      price: item.price?.$numberDecimal ? parseFloat(item.price.$numberDecimal) : item.price || '',
      category: item.category || '',
      ingredients: Array.isArray(item.ingredients) ? item.ingredients.join(', ') : '',
      dietary_info: Array.isArray(item.dietary_info) ? item.dietary_info.join(', ') : '',
      image_url: item.image_url || '',
      is_available: item.is_available !== undefined ? item.is_available : true
    });
    setImageUpload(null);
  };

  const resetMenuForm = () => {
    setMenuFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      ingredients: '',
      dietary_info: '',
      image_url: '',
      is_available: true
    });
    setEditingItem(null);
    setImageUpload(null);
  };

  const startEditPackage = (pkg) => {
    setEditingPackage(pkg);
    setPackageFormData({
      name: pkg.name || '',
      description: pkg.description || '',
      price: pkg.price || '',
      category: pkg.category || '',
      items: Array.isArray(pkg.items) ? pkg.items.join(', ') : '',
      serves: pkg.serves || '',
      preparation_time: pkg.preparation_time || '',
      is_available: pkg.is_available !== undefined ? pkg.is_available : true,
      image_url: pkg.image_url || ''
    });
    setShowPackageForm(true);
  };

  const viewPackageDetails = (pkg) => {
    setViewingPackage(pkg);
    setPackageFormData({
      name: pkg.name || '',
      description: pkg.description || '',
      price: pkg.price || '',
      category: pkg.category || '',
      items: Array.isArray(pkg.items) ? pkg.items.join(', ') : '',
      serves: pkg.serves || '',
      preparation_time: pkg.preparation_time || '',
      is_available: pkg.is_available !== undefined ? pkg.is_available : true,
      image_url: pkg.image_url || ''
    });
    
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
    
    // Reset image upload states
    if (packageImagePreview && packageImagePreview.startsWith('blob:')) {
      revokeImagePreview(packageImagePreview);
    }
    setPackageImageFile(null);
    setPackageImagePreview('');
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

  const formatPrice = (price) => {
    // Handle both $numberDecimal format and regular numbers
    if (typeof price === 'object' && price?.$numberDecimal) {
      return parseFloat(price.$numberDecimal).toFixed(2);
    }
    return typeof price === 'number' ? price.toFixed(2) : parseFloat(price || 0).toFixed(2);
  };

  const downloadReport = async () => {
    try {
      const params = {
        start_date: '2024-01-01',
        end_date: new Date().toISOString().split('T')[0]
      };

      await api.reports.downloadFoodProviderReportPDF(params);
    } catch (error) {
      console.error('Error downloading report:', error);
      alert('Failed to download report');
    }
  };

  // Add filtered arrays
  const filteredOrders = orders.filter(order =>
    order.tourist_id?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.contact_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredMenuItems = menuItems.filter(item => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      item.name?.toLowerCase().includes(searchLower) ||
      item.category?.toLowerCase().includes(searchLower) ||
      item.description?.toLowerCase().includes(searchLower)
    );
  });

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
            <button
              onClick={() => setActiveTab('gallery')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'gallery'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              <PhotoIcon className="w-4 h-4 inline mr-2" />
              Gallery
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

              {/* Report Button */}
              <button
                onClick={downloadReport}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2 whitespace-nowrap"
              >
                📊 Income Report
              </button>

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

      {/* Menu Management Tab - Enhanced */}
      {activeTab === 'menu' && (
        <div className="space-y-6">
          {/* Header with Add Button */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Menu Management</h2>
              <p className="text-gray-600">Manage your restaurant's menu items</p>
            </div>
            <button
              onClick={() => {
                resetMenuForm();
                setShowMenuForm(true);
              }}
              className="flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium shadow-sm"
            >
              <PlusIcon className="w-5 h-5" />
              Add Menu Item
            </button>
          </div>

          {/* Search Bar */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search menu items by name, category, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Menu Items Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                <span className="ml-3 text-gray-600">Loading menu items...</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Item
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Price
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Dietary Info
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredMenuItems.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                          <div className="flex flex-col items-center">
                            <BuildingStorefrontIcon className="w-12 h-12 text-gray-300 mb-4" />
                            <p className="text-lg font-medium text-gray-900 mb-2">No menu items found</p>
                            <p className="text-gray-600 mb-6">
                              {searchTerm ? 'Try adjusting your search terms' : 'Add your first menu item to get started'}
                            </p>
                            {!searchTerm && (
                              <button
                                onClick={() => {
                                  resetMenuForm();
                                  setShowMenuForm(true);
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                              >
                                <PlusIcon className="w-4 h-4" />
                                Add First Menu Item
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredMenuItems.map((item) => (
                        <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-12 w-12">
                                {item.image_url ? (
                                  <img
                                    className="h-12 w-12 rounded-lg object-cover"
                                    src={item.image_url}
                                    alt={item.name}
                                    onError={(e) => {
                                      e.target.src = 'https://via.placeholder.com/48x48?text=Food';
                                    }}
                                  />
                                ) : (
                                  <div className="h-12 w-12 rounded-lg bg-gray-200 flex items-center justify-center">
                                    <span className="text-gray-400 text-xs">No Image</span>
                                  </div>
                                )}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900 line-clamp-1">
                                  {item.name}
                                </div>
                                <div className="text-sm text-gray-500 line-clamp-2 max-w-xs">
                                  {item.description}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                              {item.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-semibold text-gray-900">
                              ${formatPrice(item.price)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.is_available
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                              }`}>
                              {item.is_available ? 'Available' : 'Unavailable'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1 max-w-40">
                              {item.dietary_info && item.dietary_info.length > 0 ? (
                                item.dietary_info.slice(0, 2).map((info, index) => (
                                  <span
                                    key={index}
                                    className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                                  >
                                    {info.replace('_', ' ')}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-gray-400">None</span>
                              )}
                              {item.dietary_info && item.dietary_info.length > 2 && (
                                <span className="text-xs text-gray-400">
                                  +{item.dietary_info.length - 2} more
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => viewMenuItemDetails(item)}
                                className="text-indigo-600 hover:text-indigo-900 p-2 hover:bg-indigo-50 rounded-lg transition-colors"
                                title="View Details"
                              >
                                <EyeIcon className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => startEdit(item)}
                                className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Edit Item"
                              >
                                <PencilIcon className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteMenuItem(item._id, item.name)}
                                className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete Item"
                              >
                                <TrashIcon className="w-4 h-4" />
                              </button>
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

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-2xl font-bold text-gray-900">{menuItems.length}</div>
              <div className="text-sm text-gray-600">Total Items</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-2xl font-bold text-green-600">
                {menuItems.filter(item => item.is_available).length}
              </div>
              <div className="text-sm text-gray-600">Available</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-2xl font-bold text-red-600">
                {menuItems.filter(item => !item.is_available).length}
              </div>
              <div className="text-sm text-gray-600">Unavailable</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-2xl font-bold text-blue-600">
                {new Set(menuItems.map(item => item.category)).size}
              </div>
              <div className="text-sm text-gray-600">Categories</div>
            </div>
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
                        onClick={() => viewPackageDetails(pkg._id)}
                        className="flex-1 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 flex items-center justify-center gap-2"
                      >
                        <EyeIcon className="w-4 h-4" />
                        View
                      </button>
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

      {/* Gallery Tab */}
      {activeTab === 'gallery' && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <GalleryManager />
        </div>
      )}

      {/* Menu Item Form Modal */}
      {showMenuForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
                </h2>
                <button
                  onClick={() => {
                    setShowMenuForm(false);
                    resetMenuForm();
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={editingItem ? handleEditMenuItem : handleAddMenuItem} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Item Name *
                    </label>
                    <input
                      type="text"
                      value={menuFormData.name}
                      onChange={(e) => setMenuFormData({ ...menuFormData, name: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Enter item name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category *
                    </label>
                    <input
                      type="text"
                      value={menuFormData.category}
                      onChange={(e) => setMenuFormData({ ...menuFormData, category: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="e.g., Appetizer, Main Course, Dessert"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={menuFormData.description}
                    onChange={(e) => setMenuFormData({ ...menuFormData, description: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    rows="3"
                    placeholder="Describe your menu item..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={menuFormData.price}
                      onChange={(e) => setMenuFormData({ ...menuFormData, price: e.target.value })}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                {/* Image Upload Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Item Image
                  </label>
                  <div className="space-y-4">
                    {(menuFormData.image_url || imageUpload) && (
                      <div className="flex items-center space-x-4">
                        <img
                          src={imageUpload ? URL.createObjectURL(imageUpload) : menuFormData.image_url}
                          alt="Preview"
                          className="w-20 h-20 object-cover rounded-lg border"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setMenuFormData({ ...menuFormData, image_url: '' });
                            setImageUpload(null);
                          }}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Remove Image
                        </button>
                      </div>
                    )}
                    <div className="flex space-x-4">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setImageUpload(e.target.files[0])}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                      />
                      <span className="text-gray-400">or</span>
                      <input
                        type="url"
                        value={menuFormData.image_url}
                        onChange={(e) => setMenuFormData({ ...menuFormData, image_url: e.target.value })}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                        placeholder="Enter image URL"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ingredients (comma separated)
                    </label>
                    <input
                      type="text"
                      value={menuFormData.ingredients}
                      onChange={(e) => setMenuFormData({ ...menuFormData, ingredients: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="e.g., Tomato, Cheese, Basil, Olive Oil"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Dietary Information (comma separated)
                    </label>
                    <input
                      type="text"
                      value={menuFormData.dietary_info}
                      onChange={(e) => setMenuFormData({ ...menuFormData, dietary_info: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="e.g., Vegetarian, Gluten-free, Vegan"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="is_available"
                    checked={menuFormData.is_available}
                    onChange={(e) => setMenuFormData({ ...menuFormData, is_available: e.target.checked })}
                    className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500 border-gray-300"
                  />
                  <label htmlFor="is_available" className="text-sm font-medium text-gray-700">
                    Item is currently available for ordering
                  </label>
                </div>

                <div className="flex gap-4 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenuForm(false);
                      resetMenuForm();
                    }}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || imageUploading}
                    className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading || imageUploading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {imageUploading ? 'Uploading...' : editingItem ? 'Updating...' : 'Adding...'}
                      </div>
                    ) : (
                      editingItem ? 'Update Item' : 'Add Item'
                    )}
                  </button>
                </div>
              </form>
            </div>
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
                <label className="block text-sm font-medium mb-2">Package Image</label>
                
                {/* File Upload Section */}
                <div className="mb-4 p-4 border-2 border-dashed border-gray-300 rounded-lg">
                  <div className="text-center">
                    <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="mt-4">
                      <label htmlFor="food-package-image-upload" className="cursor-pointer">
                        <span className="mt-2 block text-sm font-medium text-gray-900">
                          Click to upload image or drag and drop
                        </span>
                        <input
                          id="food-package-image-upload"
                          name="food-package-image-upload"
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const validation = validateImageFile(file);
                              if (validation.valid) {
                                setPackageImageFile(file);
                                setPackageImagePreview(createImagePreview(file));
                              } else {
                                toast.error(validation.error);
                              }
                            }
                          }}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">PNG, JPG, GIF, WebP up to 5MB</p>
                  </div>
                </div>

                {/* Image preview */}
                {packageImagePreview && (
                  <div className="mb-4">
                    <div className="relative inline-block">
                      <img
                        src={packageImagePreview}
                        alt="Package preview"
                        className="w-32 h-32 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (packageImagePreview.startsWith('blob:')) {
                            revokeImagePreview(packageImagePreview);
                          }
                          setPackageImageFile(null);
                          setPackageImagePreview('');
                        }}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"
                      >
                        <XCircleIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">New image (will be uploaded on save)</p>
                  </div>
                )}

                {/* URL input as alternative */}
                <input
                  type="url"
                  value={packageFormData.image_url}
                  onChange={(e) => setPackageFormData({ ...packageFormData, image_url: e.target.value })}
                  placeholder="Or enter image URL"
                  disabled={packageImageFile !== null}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 disabled:opacity-50"
                />
                
                {/* Show existing image if available */}
                {packageFormData.image_url && !packageImagePreview && (
                  <div className="mt-2">
                    <img
                      src={packageFormData.image_url}
                      alt="Current package"
                      className="w-32 h-32 object-cover rounded"
                    />
                    <p className="text-xs text-gray-500 mt-1">Current image</p>
                  </div>
                )}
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

              <div className="flex gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setShowPackageForm(false);
                    resetPackageForm();
                  }}
                  disabled={packageUploading}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={packageUploading}
                  className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {packageUploading ? (
                    <>
                      <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                      Uploading...
                    </>
                  ) : (
                    <>{editingPackage ? 'Update' : 'Add'} Package</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Details Modal - Enhanced */}
      {showOrderDetails && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  Order Details - {selectedOrder.order_number}
                </h2>
                <button
                  onClick={() => setShowOrderDetails(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-500">Order Number</span>
                    <p className="text-sm font-semibold text-gray-900">{selectedOrder.order_number}</p>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-500">Status</span>
                    <span className={getStatusBadgeClass(selectedOrder.status)}>
                      {selectedOrder.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Customer Information</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-500">Name:</span>
                      <p className="text-sm font-medium text-gray-900">{selectedOrder.tourist_id?.name || selectedOrder.contact_name || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Email:</span>
                      <p className="text-sm font-medium text-gray-900">{selectedOrder.tourist_id?.email || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Phone:</span>
                      <p className="text-sm font-medium text-gray-900">{selectedOrder.contact_phone || 'N/A'}</p>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-sm text-gray-500">Delivery Address:</span>
                      <p className="text-sm font-medium text-gray-900">{selectedOrder.delivery_address?.full_address || 'N/A'}</p>
                    </div>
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

              <div className="mt-6">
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

              <div className="flex gap-3 pt-4 border-t mt-6">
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

      {/* View Menu Item Modal */}
      {viewingItem && (
        <ViewMenuItemModal
          item={viewingItem}
          onClose={() => setViewingItem(null)}
        />
      )}

      {/* View Package Modal */}
      {viewingPackage && (
        <ViewPackageModal
          packageData={viewingPackage}


          onClose={() => setViewingPackage(null)}
        />
      )}
    </div >
  );
};
export default FoodProviderDashboard;