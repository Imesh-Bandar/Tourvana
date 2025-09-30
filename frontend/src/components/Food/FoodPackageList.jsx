import React, { useState, useEffect } from 'react';
import { foodPackageAPI } from '../../services/api';
import Alert from '../common/Alert';
import FoodPackageBooking from '../Booking/FoodPackageBooking';
import './FoodPackageList.css';

const FoodPackageList = ({ providerId = null, showBookingModal = true }) => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    min_price: '',
    max_price: '',
    sort: 'createdAt',
    order: 'desc'
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    total_pages: 1,
    total_items: 0,
    items_per_page: 12
  });

  useEffect(() => {
    fetchPackages();
  }, [filters, providerId]);

  const fetchPackages = async (page = 1) => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        page,
        limit: pagination.items_per_page
      };

      let response;
      if (providerId) {
        response = await foodPackageAPI.getPackagesByProvider(providerId, params);
      } else {
        response = await foodPackageAPI.getAllPackages(params);
      }

      if (response.success) {
        setPackages(response.data.packages);
        setPagination(response.data.pagination);
      } else {
        setAlert({ type: 'error', message: 'Failed to load food packages' });
      }
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBookPackage = (pkg) => {
    setSelectedPackage(pkg);
    setShowBooking(true);
  };

  const handleBookingComplete = (bookingData) => {
    setAlert({ 
      type: 'success', 
      message: `Package booked successfully! Order number: ${bookingData.order_number}` 
    });
    setShowBooking(false);
    setSelectedPackage(null);
  };

  const handlePageChange = (newPage) => {
    fetchPackages(newPage);
  };

  if (loading && packages.length === 0) {
    return (
      <div className="food-package-list loading">
        <div className="loading-spinner">Loading food packages...</div>
      </div>
    );
  }

  return (
    <div className="food-package-list">
      <div className="package-header">
        <h2>{providerId ? 'Provider Food Packages' : 'Available Food Packages'}</h2>
        <p>Discover delicious meal packages from top food providers</p>
      </div>

      {alert && (
        <Alert 
          type={alert.type} 
          message={alert.message} 
          onClose={() => setAlert(null)}
          autoClose={alert.type === 'success'}
        />
      )}

      {/* Filters */}
      <div className="filters-section">
        <div className="filter-row">
          <div className="filter-group">
            <input
              type="text"
              placeholder="Search packages..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="search-input"
            />
          </div>
          <div className="filter-group">
            <input
              type="number"
              placeholder="Min Price"
              value={filters.min_price}
              onChange={(e) => handleFilterChange('min_price', e.target.value)}
              className="price-input"
            />
          </div>
          <div className="filter-group">
            <input
              type="number"
              placeholder="Max Price"
              value={filters.max_price}
              onChange={(e) => handleFilterChange('max_price', e.target.value)}
              className="price-input"
            />
          </div>
          <div className="filter-group">
            <select
              value={`${filters.sort}-${filters.order}`}
              onChange={(e) => {
                const [sort, order] = e.target.value.split('-');
                handleFilterChange('sort', sort);
                handleFilterChange('order', order);
              }}
              className="sort-select"
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="total_price-asc">Price: Low to High</option>
              <option value="total_price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Package Grid */}
      {packages.length === 0 ? (
        <div className="no-packages">
          <p>No food packages found matching your criteria.</p>
        </div>
      ) : (
        <>
          <div className="packages-grid">
            {packages.map((pkg) => (
              <div key={pkg._id} className="package-card">
                <div className="package-image">
                  {pkg.image_url ? (
                    <img src={pkg.image_url} alt={pkg.display_name} />
                  ) : (
                    <div className="placeholder-image">
                      <span>🍽️</span>
                    </div>
                  )}
                </div>
                
                <div className="package-content">
                  <h3 className="package-name">{pkg.display_name}</h3>
                  <p className="package-description">{pkg.package_name}</p>
                  
                  {pkg.provider_id && (
                    <div className="provider-info">
                      <span className="provider-name">By {pkg.provider_id.name}</span>
                      {pkg.provider_id.location && (
                        <span className="provider-location">📍 {pkg.provider_id.location}</span>
                      )}
                    </div>
                  )}

                  <div className="package-items">
                    <h4>Includes:</h4>
                    <ul>
                      {pkg.food_items?.slice(0, 3).map((item, index) => (
                        <li key={index}>
                          {item.item_id?.name || 'Food Item'} x{item.quantity}
                        </li>
                      ))}
                      {pkg.food_items?.length > 3 && (
                        <li>+{pkg.food_items.length - 3} more items</li>
                      )}
                    </ul>
                  </div>

                  <div className="package-pricing">
                    {pkg.discounted_price && (
                      <span className="original-price">
                        LKR {parseFloat(pkg.total_price).toFixed(2)}
                      </span>
                    )}
                    <span className="current-price">
                      LKR {parseFloat(pkg.discounted_price || pkg.total_price).toFixed(2)}
                    </span>
                  </div>

                  <div className="package-actions">
                    <button 
                      className="view-details-btn"
                      onClick={() => {/* Add view details functionality */}}
                    >
                      View Details
                    </button>
                    {showBookingModal && (
                      <button 
                        className="book-btn"
                        onClick={() => handleBookPackage(pkg)}
                        disabled={!pkg.is_available}
                      >
                        {pkg.is_available ? 'Book Package' : 'Unavailable'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.total_pages > 1 && (
            <div className="pagination">
              <button 
                onClick={() => handlePageChange(pagination.current_page - 1)}
                disabled={pagination.current_page === 1}
                className="pagination-btn"
              >
                Previous
              </button>
              
              <span className="pagination-info">
                Page {pagination.current_page} of {pagination.total_pages}
                ({pagination.total_items} total packages)
              </span>
              
              <button 
                onClick={() => handlePageChange(pagination.current_page + 1)}
                disabled={pagination.current_page === pagination.total_pages}
                className="pagination-btn"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Booking Modal */}
      {showBooking && selectedPackage && (
        <div className="booking-modal">
          <div className="modal-overlay" onClick={() => setShowBooking(false)} />
          <div className="modal-content">
            <button 
              className="modal-close"
              onClick={() => setShowBooking(false)}
            >
              ×
            </button>
            <FoodPackageBooking 
              packageId={selectedPackage._id}
              onBookingComplete={handleBookingComplete}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodPackageList;