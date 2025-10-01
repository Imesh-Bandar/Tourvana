import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { foodPackageAPI, foodBookingAPI } from '../../services/api';
import Alert from '../common/Alert';
import './FoodPackageBooking.css';
import { SparklesIcon } from '@heroicons/react/24/outline'
import { Leaf } from 'lucide-react';
const FoodPackageBooking = ({ packageId, onBookingComplete }) => {
  const { user } = useAuth();
  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);
  
  const [formData, setFormData] = useState({
    booking_date: '',
    delivery_time: '',
    service_type: 'delivery',
    delivery_address: {
      street: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'Sri Lanka',
      full_address: ''
    },
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: '',
    special_requests: '',
    dietary_restrictions: [],
    allergies: [],
    payment_method: 'cash'
  });

  useEffect(() => {
    fetchPackageDetails();
  }, [packageId]);

  const fetchPackageDetails = async () => {
    try {
      setLoading(true);
      const response = await foodPackageAPI.getPackageById(packageId);
      if (response.success) {
        setPackageData(response.data.package);
      } else {
        setAlert({ type: 'error', message: 'Failed to load package details' });
      }
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('delivery_address.')) {
      const addressField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        delivery_address: {
          ...prev.delivery_address,
          [addressField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleArrayInputChange = (field, value) => {
    const items = value.split(',').map(item => item.trim()).filter(item => item);
    setFormData(prev => ({
      ...prev,
      [field]: items
    }));
  };

  const validateForm = () => {
    const errors = [];
    
    if (!formData.booking_date) errors.push('Booking date is required');
    if (!formData.delivery_time) errors.push('Delivery/pickup time is required');
    if (!formData.contact_name) errors.push('Contact name is required');
    if (!formData.contact_email) errors.push('Contact email is required');
    if (!formData.contact_phone) errors.push('Contact phone is required');
    
    if (formData.service_type === 'delivery') {
      if (!formData.delivery_address.street) errors.push('Street address is required for delivery');
      if (!formData.delivery_address.city) errors.push('City is required for delivery');
    }

    // Validate booking date (must be at least 24 hours in advance)
    const bookingDate = new Date(formData.booking_date);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    if (bookingDate < tomorrow) {
      errors.push('Booking date must be at least 24 hours in advance');
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (errors.length > 0) {
      setAlert({ type: 'error', message: errors.join('. ') });
      return;
    }

    try {
      setSubmitting(true);
      setAlert(null);

      // Prepare booking data
      const bookingData = {
        package_id: packageId,
        ...formData,
        delivery_address: formData.service_type === 'delivery' ? {
          ...formData.delivery_address,
          full_address: `${formData.delivery_address.street}, ${formData.delivery_address.city}, ${formData.delivery_address.state} ${formData.delivery_address.postal_code}, ${formData.delivery_address.country}`
        } : null
      };

      const response = await foodBookingAPI.createPackageBooking(bookingData);
      
      if (response.success) {
        setAlert({ 
          type: 'success', 
          message: `Booking created successfully! Order number: ${response.data.order_number}` 
        });
        
        // Reset form
        setFormData({
          ...formData,
          booking_date: '',
          delivery_time: '',
          special_requests: '',
          dietary_restrictions: [],
          allergies: []
        });

        // Call completion callback
        if (onBookingComplete) {
          onBookingComplete(response.data);
        }
      } else {
        setAlert({ type: 'error', message: response.message || 'Failed to create booking' });
      }
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  const calculateTotal = () => {
    if (!packageData) return 0;
    const subtotal = parseFloat(packageData.discounted_price || packageData.total_price);
    const deliveryFee = formData.service_type === 'delivery' ? 5.00 : 0;
    const tax = subtotal * 0.08;
    return subtotal + deliveryFee + tax;
  };

  if (loading) {
    return (
      <div className="food-package-booking loading">
        <div className="loading-spinner">Loading package details...</div>
      </div>
    );
  }

  if (!packageData) {
    return (
      <div className="food-package-booking error">
        <Alert type="error" message="Package not found" />
      </div>
    );
  }

  return (
    <div className="food-package-booking">
      <div className="package-header">
        <h2>Book Food Package</h2>
        <div className="package-info">
          <h3>{packageData.display_name}</h3>
          <p className="package-description">{packageData.package_name}</p>
          <div className="package-price">
            {packageData.discounted_price && (
              <span className="original-price">LKR {parseFloat(packageData.total_price).toFixed(2)}</span>
            )}
            <span className="current-price">
              LKR {parseFloat(packageData.discounted_price || packageData.total_price).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {alert && (
        <Alert 
          type={alert.type} 
          message={alert.message} 
          onClose={() => setAlert(null)}
          autoClose={alert.type === 'success'}
        />
      )}

      <form onSubmit={handleSubmit} className="booking-form">
        <div className="form-section">
          <h4>Booking Details</h4>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="booking_date">Booking Date *</label>
              <input
                type="date"
                id="booking_date"
                name="booking_date"
                value={formData.booking_date}
                onChange={handleInputChange}
                min={new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="delivery_time">Preferred Time *</label>
              <select
                id="delivery_time"
                name="delivery_time"
                value={formData.delivery_time}
                onChange={handleInputChange}
                required
              >
                <option value="">Select time</option>
                <option value="08:00-10:00">8:00 AM - 10:00 AM</option>
                <option value="10:00-12:00">10:00 AM - 12:00 PM</option>
                <option value="12:00-14:00">12:00 PM - 2:00 PM</option>
                <option value="14:00-16:00">2:00 PM - 4:00 PM</option>
                <option value="16:00-18:00">4:00 PM - 6:00 PM</option>
                <option value="18:00-20:00">6:00 PM - 8:00 PM</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="service_type">Service Type *</label>
            <select
              id="service_type"
              name="service_type"
              value={formData.service_type}
              onChange={handleInputChange}
              required
            >
              <option value="delivery">Delivery (+LKR 5.00)</option>
              <option value="pickup">Pickup</option>
              <option value="dine-in">Dine-in</option>
            </select>
          </div>
        </div>

        {formData.service_type === 'delivery' && (
          <div className="form-section">
            <h4>Delivery Address</h4>
            <div className="form-group">
              <label htmlFor="delivery_address.street">Street Address *</label>
              <input
                type="text"
                id="delivery_address.street"
                name="delivery_address.street"
                value={formData.delivery_address.street}
                onChange={handleInputChange}
                placeholder="Enter street address"
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="delivery_address.city">City *</label>
                <input
                  type="text"
                  id="delivery_address.city"
                  name="delivery_address.city"
                  value={formData.delivery_address.city}
                  onChange={handleInputChange}
                  placeholder="Enter city"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="delivery_address.state">State/Province</label>
                <input
                  type="text"
                  id="delivery_address.state"
                  name="delivery_address.state"
                  value={formData.delivery_address.state}
                  onChange={handleInputChange}
                  placeholder="Enter state/province"
                />
              </div>
              <div className="form-group">
                <label htmlFor="delivery_address.postal_code">Postal Code</label>
                <input
                  type="text"
                  id="delivery_address.postal_code"
                  name="delivery_address.postal_code"
                  value={formData.delivery_address.postal_code}
                  onChange={handleInputChange}
                  placeholder="Enter postal code"
                />
              </div>
            </div>
          </div>
        )}

        <div className="form-section">
          <h4>Contact Information</h4>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="contact_name">Contact Name *</label>
              <input
                type="text"
                id="contact_name"
                name="contact_name"
                value={formData.contact_name}
                onChange={handleInputChange}
                placeholder="Enter contact name"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="contact_phone">Phone Number *</label>
              <input
                type="tel"
                id="contact_phone"
                name="contact_phone"
                value={formData.contact_phone}
                onChange={handleInputChange}
                placeholder="Enter phone number"
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="contact_email">Email Address *</label>
            <input
              type="email"
              id="contact_email"
              name="contact_email"
              value={formData.contact_email}
              onChange={handleInputChange}
              placeholder="Enter email address"
              required
            />
          </div>
        </div>

        <div className="form-section">
          <h4>Additional Information</h4>
          <div className="form-group">
            <label htmlFor="dietary_restrictions">Dietary Restrictions</label>
            <input
              type="text"
              id="dietary_restrictions"
              name="dietary_restrictions"
              value={formData.dietary_restrictions.join(', ')}
              onChange={(e) => handleArrayInputChange('dietary_restrictions', e.target.value)}
              placeholder="e.g., Vegetarian, Vegan, Halal (separate with commas)"
            />
          </div>
          <div className="form-group">
            <label htmlFor="allergies">Allergies</label>
            <input
              type="text"
              id="allergies"
              name="allergies"
              value={formData.allergies.join(', ')}
              onChange={(e) => handleArrayInputChange('allergies', e.target.value)}
              placeholder="e.g., Nuts, Dairy, Shellfish (separate with commas)"
            />
          </div>
          <div className="form-group">
            <label htmlFor="special_requests">Special Requests</label>
            <textarea
              id="special_requests"
              name="special_requests"
              value={formData.special_requests}
              onChange={handleInputChange}
              placeholder="Any special requests or instructions..."
              rows="3"
            />
          </div>
        </div>

        <div className="form-section">
          <h4>Payment Method</h4>
          <div className="form-group">
            <select
              id="payment_method"
              name="payment_method"
              value={formData.payment_method}
              onChange={handleInputChange}
            >
              <option value="cash">Cash on Delivery</option>
              <option value="card">Credit/Debit Card</option>
              <option value="online">Online Payment</option>
            </select>
          </div>
        </div>

        <div className="booking-summary">
          <h4>Order Summary</h4>
          <div className="summary-row">
            <span>Package Price:</span>
            <span>LKR {parseFloat(packageData.discounted_price || packageData.total_price).toFixed(2)}</span>
          </div>
          {formData.service_type === 'delivery' && (
            <div className="summary-row">
              <span>Delivery Fee:</span>
              <span>LKR 5.00</span>
            </div>
          )}
          <div className="summary-row">
            <span>Tax (8%):</span>
            <span>LKR {(parseFloat(packageData.discounted_price || packageData.total_price) * 0.08).toFixed(2)}</span>
          </div>
          <div className="summary-row total">
            <span>Total Amount:</span>
            <span>LKR {calculateTotal().toFixed(2)}</span>
          </div>
        </div>

        <button 
          type="submit" 
          className="submit-btn"
          disabled={submitting}
        >
          {submitting ? 'Creating Booking...' : 'Book Package'}
        </button>
      </form>
    </div>
  );
};

export default FoodPackageBooking;