import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { foodMenuBookingAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import { ArrowLeftIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';

/**
 * Food Menu Booking Page
 * Complete booking form for food menu items
 */
const FoodMenuBookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { serviceData: menuItem, providerId } = location.state || {};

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
            message: 'Your food order has been submitted. The provider will review and confirm shortly.',
            bookingNumber: response.data.booking.booking_number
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
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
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

  // Get minimum booking date (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back
        </button>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6 text-white">
            <div className="flex items-center gap-3">
              <ShoppingCartIcon className="w-8 h-8" />
              <div>
                <h1 className="text-3xl font-bold">Complete Your Order</h1>
                <p className="mt-1 opacity-90">Fill in the details below to book your meal</p>
              </div>
            </div>
          </div>

          {/* Selected Item Preview */}
          <div className="p-6 bg-gray-50 border-b">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Selected Item</h3>
            <div className="flex items-center gap-4 bg-white p-4 rounded-lg">
              {menuItem.image_url && (
                <img 
                  src={menuItem.image_url} 
                  alt={menuItem.name}
                  className="w-20 h-20 object-cover rounded-lg"
                />
              )}
              <div className="flex-1">
                <h4 className="text-lg font-bold text-gray-900">{menuItem.name}</h4>
                <p className="text-gray-600 text-sm mt-1">{menuItem.description}</p>
                <p className="text-xl font-bold text-orange-600 mt-2">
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
                Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="quantity"
                min="1"
                max="99"
                value={formData.quantity}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>

            {/* Special Instructions for this item */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Special Instructions for this Item
              </label>
              <textarea
                name="special_instructions"
                value={formData.special_instructions}
                onChange={handleChange}
                rows="2"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="e.g., Extra spicy, No onions, Well done"
              />
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Booking Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="booking_date"
                  value={formData.booking_date}
                  onChange={handleChange}
                  min={minDate}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {formData.service_type === 'delivery' ? 'Delivery' : formData.service_type === 'pickup' ? 'Pickup' : 'Dining'} Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  name="delivery_time"
                  value={formData.delivery_time}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            {/* Service Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Service Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { value: 'delivery', label: 'Delivery', icon: '🚚' },
                  { value: 'pickup', label: 'Pickup', icon: '🏪' },
                  { value: 'dine_in', label: 'Dine In', icon: '🍽️' }
                ].map(type => (
                  <label
                    key={type.value}
                    className={`flex flex-col items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      formData.service_type === type.value
                        ? 'border-orange-500 bg-orange-50 shadow-md'
                        : 'border-gray-300 hover:border-gray-400 hover:shadow-sm'
                    }`}
                  >
                    <input
                      type="radio"
                      name="service_type"
                      value={type.value}
                      checked={formData.service_type === type.value}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <span className="text-3xl mb-2">{type.icon}</span>
                    <span className="font-medium">{type.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Delivery Address (only if delivery) */}
            {formData.service_type === 'delivery' && (
              <div className="space-y-4 p-6 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <MapPinIcon className="w-5 h-5 text-blue-600" />
                  Delivery Address
                </h3>
                <input
                  type="text"
                  name="delivery_address.street"
                  value={formData.delivery_address.street}
                  onChange={handleChange}
                  placeholder="Street Address"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="delivery_address.city"
                    value={formData.delivery_address.city}
                    onChange={handleChange}
                    placeholder="City"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                  <input
                    type="text"
                    name="delivery_address.state"
                    value={formData.delivery_address.state}
                    onChange={handleChange}
                    placeholder="State"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="delivery_address.zipCode"
                    value={formData.delivery_address.zipCode}
                    onChange={handleChange}
                    placeholder="Zip Code"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                  <input
                    type="text"
                    name="delivery_address.country"
                    value={formData.delivery_address.country}
                    onChange={handleChange}
                    placeholder="Country"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
            )}

            {/* Contact Information */}
            <div className="space-y-4 p-6 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900">Contact Information</h3>
              <input
                type="text"
                name="contact_name"
                value={formData.contact_name}
                onChange={handleChange}
                placeholder="Your Name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="email"
                  name="contact_email"
                  value={formData.contact_email}
                  onChange={handleChange}
                  placeholder="Email"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
                <input
                  type="tel"
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleChange}
                  placeholder="Phone Number"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Any other special requests or notes..."
              />
            </div>

            {/* Pricing Summary */}
            <div className="p-6 bg-gradient-to-br from-orange-50 to-red-50 rounded-lg border-2 border-orange-200">
              <h3 className="font-semibold text-gray-900 mb-4 text-lg">Order Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {menuItem.name} × {formData.quantity}
                  </span>
                  <span className="font-medium">${pricing.subtotal.toFixed(2)}</span>
                </div>
                {formData.service_type === 'delivery' && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="font-medium">${pricing.deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax (8%)</span>
                  <span className="font-medium">${pricing.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 pt-3 border-t-2 border-orange-300">
                  <span>Total</span>
                  <span className="text-orange-600">${pricing.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Creating Booking...
                  </span>
                ) : (
                  'Complete Booking'
                )}
              </button>
            </div>

            <p className="text-sm text-gray-500 text-center mt-4">
              By completing this booking, you agree to our terms and conditions. 
              The provider will review and confirm your booking shortly.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FoodMenuBookingPage;
