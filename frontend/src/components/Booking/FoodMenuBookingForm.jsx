import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { foodMenuBookingAPI } from '../../services/api';
import { toast } from 'react-hot-toast';

/**
 * Food Menu Booking Form Component
 * 
 * Usage:
 * Navigate to this form with state containing:
 * - menuItem: The menu item to book
 * - providerId: The food provider's user ID
 * 
 * Example:
 * navigate('/book-food-menu', {
 *   state: {
 *     menuItem: { _id, name, price, image_url, ... },
 *     providerId: 'provider_user_id'
 *   }
 * });
 */
const FoodMenuBookingForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { menuItem, providerId } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    quantity: 1,
    special_instructions: '',
    booking_date: '',
    delivery_time: '',
    service_type: 'delivery',
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    delivery_address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'USA'
    },
    dietary_restrictions: '',
    allergies: '',
    special_requests: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const calculateTotal = () => {
    const itemPrice = typeof menuItem?.price === 'object' 
      ? parseFloat(menuItem.price.$numberDecimal) 
      : parseFloat(menuItem?.price || 0);
    
    const subtotal = itemPrice * formData.quantity;
    const deliveryFee = formData.service_type === 'delivery' ? 5.00 : 0;
    const tax = subtotal * 0.08; // 8% tax
    
    return {
      subtotal,
      deliveryFee,
      tax,
      total: subtotal + deliveryFee + tax
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!menuItem || !providerId) {
      toast.error('Missing booking information');
      return;
    }

    try {
      setLoading(true);

      const pricing = calculateTotal();

      const bookingData = {
        provider_id: providerId,
        items: [
          {
            menu_item_id: menuItem._id,
            quantity: parseInt(formData.quantity),
            special_instructions: formData.special_instructions
          }
        ],
        booking_date: formData.booking_date,
        delivery_time: formData.delivery_time,
        service_type: formData.service_type,
        delivery_address: formData.service_type === 'delivery' ? formData.delivery_address : undefined,
        contact_name: formData.contact_name,
        contact_email: formData.contact_email,
        contact_phone: formData.contact_phone,
        dietary_restrictions: formData.dietary_restrictions ? formData.dietary_restrictions.split(',').map(s => s.trim()) : [],
        allergies: formData.allergies ? formData.allergies.split(',').map(s => s.trim()) : [],
        special_requests: formData.special_requests,
        delivery_fee: pricing.deliveryFee,
        tax: pricing.tax,
        discount: 0
      };

      const response = await foodMenuBookingAPI.createBooking(bookingData);

      if (response.success) {
        toast.success('Booking created successfully!');
        navigate('/tourist/dashboard', { 
          state: { 
            message: 'Your booking has been submitted. The provider will review and confirm shortly.' 
          }
        });
      }
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  if (!menuItem || !providerId) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Invalid Booking Request</h2>
          <p className="text-gray-600 mb-6">Missing menu item or provider information</p>
          <button
            onClick={() => navigate('/browse/food')}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Browse Food
          </button>
        </div>
      </div>
    );
  }

  const pricing = calculateTotal();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6 text-white">
          <h1 className="text-3xl font-bold">Complete Your Booking</h1>
          <p className="mt-2 opacity-90">Fill in the details below to book your meal</p>
        </div>

        {/* Selected Item Preview */}
        <div className="p-6 bg-gray-50 border-b">
          <div className="flex items-center gap-4">
            {menuItem.image_url && (
              <img 
                src={menuItem.image_url} 
                alt={menuItem.name}
                className="w-24 h-24 object-cover rounded-lg"
              />
            )}
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900">{menuItem.name}</h3>
              <p className="text-gray-600 mt-1">{menuItem.description}</p>
              <p className="text-2xl font-bold text-orange-600 mt-2">
                ${typeof menuItem.price === 'object' ? parseFloat(menuItem.price.$numberDecimal).toFixed(2) : parseFloat(menuItem.price).toFixed(2)}
                <span className="text-sm font-normal text-gray-500"> per item</span>
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantity *
            </label>
            <input
              type="number"
              name="quantity"
              min="1"
              value={formData.quantity}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              required
            />
          </div>

          {/* Special Instructions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Special Instructions
            </label>
            <textarea
              name="special_instructions"
              value={formData.special_instructions}
              onChange={handleChange}
              rows="2"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              placeholder="e.g., Extra spicy, No onions"
            />
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Booking Date *
              </label>
              <input
                type="date"
                name="booking_date"
                value={formData.booking_date}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Delivery/Pickup Time *
              </label>
              <input
                type="time"
                name="delivery_time"
                value={formData.delivery_time}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>
          </div>

          {/* Service Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Service Type *
            </label>
            <div className="grid grid-cols-3 gap-4">
              {['delivery', 'pickup', 'dine_in'].map(type => (
                <label
                  key={type}
                  className={`flex items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                    formData.service_type === type
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input
                    type="radio"
                    name="service_type"
                    value={type}
                    checked={formData.service_type === type}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <span className="text-center font-medium capitalize">
                    {type.replace('_', ' ')}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Delivery Address (only if delivery) */}
          {formData.service_type === 'delivery' && (
            <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900">Delivery Address</h3>
              <input
                type="text"
                name="delivery_address.street"
                value={formData.delivery_address.street}
                onChange={handleChange}
                placeholder="Street Address *"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                required
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  name="delivery_address.city"
                  value={formData.delivery_address.city}
                  onChange={handleChange}
                  placeholder="City *"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  required
                />
                <input
                  type="text"
                  name="delivery_address.state"
                  value={formData.delivery_address.state}
                  onChange={handleChange}
                  placeholder="State *"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  name="delivery_address.zipCode"
                  value={formData.delivery_address.zipCode}
                  onChange={handleChange}
                  placeholder="Zip Code *"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  required
                />
                <input
                  type="text"
                  name="delivery_address.country"
                  value={formData.delivery_address.country}
                  onChange={handleChange}
                  placeholder="Country *"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>
            </div>
          )}

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Contact Information</h3>
            <input
              type="text"
              name="contact_name"
              value={formData.contact_name}
              onChange={handleChange}
              placeholder="Your Name *"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              required
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="email"
                name="contact_email"
                value={formData.contact_email}
                onChange={handleChange}
                placeholder="Email *"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                required
              />
              <input
                type="tel"
                name="contact_phone"
                value={formData.contact_phone}
                onChange={handleChange}
                placeholder="Phone Number *"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>
          </div>

          {/* Dietary Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dietary Restrictions
              </label>
              <input
                type="text"
                name="dietary_restrictions"
                value={formData.dietary_restrictions}
                onChange={handleChange}
                placeholder="e.g., Vegetarian, Vegan (comma separated)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Allergies
              </label>
              <input
                type="text"
                name="allergies"
                value={formData.allergies}
                onChange={handleChange}
                placeholder="e.g., Nuts, Shellfish (comma separated)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          {/* Special Requests */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Special Requests
            </label>
            <textarea
              name="special_requests"
              value={formData.special_requests}
              onChange={handleChange}
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              placeholder="Any other special requests or notes..."
            />
          </div>

          {/* Pricing Summary */}
          <div className="p-6 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal ({formData.quantity} × ${menuItem.price})</span>
                <span className="font-medium">${pricing.subtotal.toFixed(2)}</span>
              </div>
              {formData.service_type === 'delivery' && (
                <div className="flex justify-between text-sm">
                  <span>Delivery Fee</span>
                  <span className="font-medium">${pricing.deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span>Tax (8%)</span>
                <span className="font-medium">${pricing.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t">
                <span>Total</span>
                <span className="text-orange-600">${pricing.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Booking...' : 'Complete Booking'}
            </button>
          </div>

          <p className="text-sm text-gray-500 text-center">
            By completing this booking, you agree to our terms and conditions. 
            The provider will review and confirm your booking shortly.
          </p>
        </form>
      </div>
    </div>
  );
};

export default FoodMenuBookingForm;
