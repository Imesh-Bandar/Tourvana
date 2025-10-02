# Dashboard Improvements Implementation Plan

## Current Status Analysis

### Event Manager Dashboard ✅ Mostly Complete
- Has CRUD operations (Create, Edit, Delete)
- Has search functionality
- Has download report buttons
- **Missing:**
  - Enhanced delete confirmation with details
  - Better API error handling
  - Dark mode support

### Hotel Manager Dashboard ✅ Mostly Complete  
- Has CRUD operations for rooms and packages
- Has search functionality
- Has download report button
- **Missing:**
  - Package edit/delete handlers need fixing
  - Better API error handling
  - Dark mode support

### Tour Guide Dashboard ✅ Mostly Complete
- Has CRUD operations for packages
- Has search functionality
- Has download report buttons
- **Missing:**
  - Better delete confirmation
  - Dark mode support

## Issues to Fix

### 1. API Integration Issues
**Problem:** Some dashboards have incomplete API handlers
**Fix:** Ensure all CRUD operations properly call backend APIs

### 2. Delete Functionality
**Current:** Simple confirm() dialogs
**Needed:** Enhanced modals with item details and consequences

### 3. Search Functionality
**Current:** Basic filtering
**Needed:** Advanced search with multiple fields

### 4. Download/Export
**Current:** PDF download implemented
**Needed:** Add CSV export option for all data types

### 5. Dark Mode
**Current:** Not implemented
**Needed:** System-wide dark mode toggle with persistence

### 6. Footer Component
**Current:** Not present
**Needed:** Comprehensive footer with links and info

## Implementation Steps

### Step 1: Fix Hotel Manager Package Handlers ✅ Priority
```javascript
const handleEditPackage = (pkg) => {
  setSelectedPackage(pkg);
  setPackageFormData({
    package_name: pkg.package_name || '',
    description: pkg.description || '',
    price: pkg.price || '',
    duration_nights: pkg.duration_nights || '',
    inclusions: Array.isArray(pkg.inclusions) ? pkg.inclusions.join(', ') : pkg.inclusions || '',
    room_type: pkg.room_type || '',
    max_guests: pkg.max_guests || '',
    is_active: pkg.is_active !== undefined ? pkg.is_active : true,
    image_url: pkg.image_url || ''
  });
  setShowPackageForm(true);
};

const handleDeletePackage = async (packageId) => {
  if (!confirm('Are you sure you want to delete this package?')) return;
  
  try {
    const response = await api.packageManagement.deletePackage(packageId);
    if (response.success) {
      toast.success('Package deleted successfully!');
      fetchPackages();
    }
  } catch (error) {
    console.error('Error deleting package:', error);
    toast.error('Failed to delete package');
  }
};

const handleSavePackage = async (e) => {
  e.preventDefault();
  
  try {
    setLoading(true);
    
    const packageData = {
      ...packageFormData,
      price: parseFloat(packageFormData.price) || 0,
      duration_nights: parseInt(packageFormData.duration_nights) || 0,
      max_guests: parseInt(packageFormData.max_guests) || 0,
      inclusions: packageFormData.inclusions.split(',').map(i => i.trim())
    };
    
    let response;
    if (selectedPackage) {
      response = await api.packageManagement.updatePackage(selectedPackage._id, packageData);
    } else {
      response = await api.packageManagement.createPackage(packageData);
    }
    
    if (response.success) {
      toast.success(`Package ${selectedPackage ? 'updated' : 'created'} successfully!`);
      setShowPackageForm(false);
      fetchPackages();
    }
  } catch (error) {
    console.error('Error saving package:', error);
    toast.error('Failed to save package');
  } finally {
    setLoading(false);
  }
};
```

### Step 2: Create Enhanced Delete Confirmation Component
```javascript
// components/common/DeleteConfirmationModal.jsx
const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, itemName, itemDetails, itemType }) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl max-w-md w-full p-6">
        <div className="flex items-center mb-4">
          <ExclamationTriangleIcon className="w-12 h-12 text-red-500 mr-4" />
          <div>
            <h3 className="text-xl font-bold text-gray-900">Delete {itemType}?</h3>
            <p className="text-sm text-gray-600">This action cannot be undone</p>
          </div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <p className="text-sm font-medium text-gray-700 mb-2">You are about to delete:</p>
          <p className="text-lg font-bold text-gray-900">{itemName}</p>
          {itemDetails && (
            <ul className="mt-2 text-sm text-gray-600 space-y-1">
              {Object.entries(itemDetails).map(([key, value]) => (
                <li key={key}>• {key}: {value}</li>
              ))}
            </ul>
          )}
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
          >
            Delete {itemType}
          </button>
        </div>
      </div>
    </div>
  );
};
```

### Step 3: Create Dark Mode Context
```javascript
// context/ThemeContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
```

### Step 4: Create Dark Mode Toggle Button
```javascript
// components/common/DarkModeToggle.jsx
import { MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../../context/ThemeContext';

const DarkModeToggle = () => {
  const { darkMode, toggleDarkMode } = useTheme();
  
  return (
    <button
      onClick={toggleDarkMode}
      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {darkMode ? (
        <SunIcon className="w-6 h-6 text-yellow-400" />
      ) : (
        <MoonIcon className="w-6 h-6 text-gray-600" />
      )}
    </button>
  );
};
```

### Step 5: Create Footer Component
```javascript
// components/common/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Tourvana</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Your trusted platform for amazing travel experiences and tourism services.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300">
                <span className="sr-only">Facebook</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"/>
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300">
                <span className="sr-only">Instagram</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"/>
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300">
                <span className="sr-only">Twitter</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li><Link to="/" className="text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400">Home</Link></li>
              <li><Link to="/about" className="text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400">About Us</Link></li>
              <li><Link to="/browse/providers" className="text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400">Find Providers</Link></li>
              <li><Link to="/contact" className="text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400">Contact</Link></li>
            </ul>
          </div>

          {/* For Providers */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">For Providers</h3>
            <ul className="space-y-3">
              <li><Link to="/register" className="text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400">Become a Provider</Link></li>
              <li><Link to="/dashboard" className="text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400">Dashboard</Link></li>
              <li><a href="#" className="text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400">Help Center</a></li>
              <li><a href="#" className="text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400">Resources</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Support</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400">FAQ</a></li>
              <li><a href="#" className="text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400">Privacy Policy</a></li>
              <li><a href="#" className="text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400">Terms of Service</a></li>
              <li><a href="#" className="text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400">Cookie Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
            © {new Date().getFullYear()} Tourvana. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
```

### Step 6: Add CSV Export Functionality
```javascript
// utils/csvExport.js
export const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) {
    alert('No data to export');
    return;
  }

  // Get headers from first object
  const headers = Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    headers.join(','), // Header row
    ...data.map(row => 
      headers.map(header => {
        const cell = row[header];
        // Handle commas and quotes in data
        const cellStr = String(cell || '').replace(/"/g, '""');
        return cellStr.includes(',') ? `"${cellStr}"` : cellStr;
      }).join(',')
    )
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
```

### Step 7: Enhanced Search Component
```javascript
// components/common/AdvancedSearch.jsx
const AdvancedSearch = ({ onSearch, fields }) => {
  const [searchParams, setSearchParams] = useState({});
  
  const handleSearch = () => {
    onSearch(searchParams);
  };
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {fields.map(field => (
          <div key={field.name}>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {field.label}
            </label>
            {field.type === 'select' ? (
              <select
                value={searchParams[field.name] || ''}
                onChange={(e) => setSearchParams({...searchParams, [field.name]: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
              >
                <option value="">All</option>
                {field.options.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            ) : (
              <input
                type={field.type}
                value={searchParams[field.name] || ''}
                onChange={(e) => setSearchParams({...searchParams, [field.name]: e.target.value})}
                placeholder={field.placeholder}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
              />
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button
          onClick={() => setSearchParams({})}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          Clear
        </button>
        <button
          onClick={handleSearch}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
        >
          Search
        </button>
      </div>
    </div>
  );
};
```

## Backend API Endpoints to Verify

### Event Manager
- ✅ GET `/api/v1/events/manager/my-events` - Fetch events
- ✅ POST `/api/v1/events/manager` - Create event
- ✅ PUT `/api/v1/events/manager/:id` - Update event
- ✅ DELETE `/api/v1/events/manager/:id` - Delete event
- ✅ GET `/api/v1/event-bookings/manager` - Get bookings

### Hotel Manager
- ✅ GET `/api/v1/hotel-manager/rooms` - Fetch rooms
- ✅ POST `/api/v1/hotel-manager/rooms` - Create room
- ✅ PUT `/api/v1/hotel-manager/rooms/:id` - Update room
- ✅ DELETE `/api/v1/hotel-manager/rooms/:id` - Delete room
- ✅ GET `/api/v1/packages` - Fetch packages
- ✅ POST `/api/v1/packages` - Create package
- ✅ PUT `/api/v1/packages/:id` - Update package
- ✅ DELETE `/api/v1/packages/:id` - Delete package
- ✅ GET `/api/v1/hotel-bookings/manager` - Get bookings

### Tour Guide
- ✅ GET `/api/v1/tour-guide/packages` - Fetch packages
- ✅ POST `/api/v1/tour-guide/packages` - Create package
- ✅ PUT `/api/v1/tour-guide/packages/:id` - Update package
- ✅ DELETE `/api/v1/tour-guide/packages/:id` - Delete package
- ✅ GET `/api/v1/tours/bookings/guide` - Get bookings

## Tailwind Dark Mode Configuration

Add to `tailwind.config.js`:
```javascript
module.exports = {
  darkMode: 'class', // Enable class-based dark mode
  // ... rest of config
}
```

## Next Steps

1. ✅ Create missing handler functions in Hotel Manager Dashboard
2. ✅ Create Delete Confirmation Modal component
3. ✅ Create Theme Context and Dark Mode Toggle
4. ✅ Create Footer Component
5. ✅ Add CSV export utility
6. ✅ Create Advanced Search component
7. ✅ Update all dashboards to use new components
8. ✅ Add dark mode classes to all dashboard components
9. ✅ Test all CRUD operations
10. ✅ Verify API endpoint connections
