import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { foodPackageBookingAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import { ArrowLeftIcon, ShoppingCartIcon, MapPinIcon } from '@heroicons/react/24/outline';

/**
 * Food Package Booking Page
 * Complete booking form for food packages
 */
const FoodPackageBookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { serviceData: packageData, providerId } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    number_of_packages: 1,
    booking_date: '',
    delivery_time: '',
    service_type: 'delivery',
    event_type: '',
    guest_count: '',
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
    special_requests: '',
    customization_requests: ''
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
    const packagePrice = parseFloat(packageData?.price || 0);
    const subtotal = packagePrice * formData.number_of_packages;
    const deliveryFee = formData.service_type === 'delivery' ? 10.00 : 0;
    const serviceFee = formData.service_type === 'catering' ? subtotal * 0.15 : 0; // 15% for catering
    const tax = subtotal * 0.08; // 8% tax
    
    return {
      subtotal,
      deliveryFee,
      serviceFee,
      tax,
      total: subtotal + deliveryFee + serviceFee + tax
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!packageData || !providerId) {
      toast.error('Missing booking information');
      return;
    }

    try {
      setLoading(true);

      const pricing = calculateTotal();

      const bookingData = {
        provider_id: providerId,
        package_id: packageData._id,
        number_of_packages: parseInt(formData.number_of_packages),
        booking_date: formData.booking_date,
        delivery_time: formData.delivery_time,
        service_type: formData.service_type,
        event_type: formData.event_type || undefined,
        event_date: formData.booking_date,
        guest_count: formData.guest_count ? parseInt(formData.guest_count) : undefined,
        delivery_address: formData.service_type === 'delivery' ? formData.delivery_address : undefined,
        contact_name: formData.contact_name,
        contact_email: formData.contact_email,
        contact_phone: formData.contact_phone,
        dietary_restrictions: formData.dietary_restrictions ? formData.dietary_restrictions.split(',').map(s => s.trim()) : [],
        allergies: formData.allergies ? formData.allergies.split(',').map(s => s.trim()) : [],
        special_requests: formData.special_requests,
        customization_requests: formData.customization_requests,
        delivery_fee: pricing.deliveryFee,
        service_charge: pricing.serviceFee,
        tax: pricing.tax,
        discount: 0
      };

      const response = await foodPackageBookingAPI.createBooking(bookingData);

      if (response.success) {
        toast.success('Package booking created successfully!');
        navigate('/tourist/dashboard', { 
          state: { 
            message: 'Your food package booking has been submitted. The provider will review and confirm shortly.',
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

  if (!packageData || !providerId) {
    return (
      <div className="max-w-2xl mx-auto p-6 mt-12">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Invalid Booking Request</h2>
          <p className="text-gray-600 mb-6">Missing package or provider information</p>
          <button
            onClick={() => navigate('/food-packages')}
            className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium"
          >
            Browse Packages
          </button>
        </div>
      </div>
    );
  }

  const pricing = calculateTotal();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          <span className="font-medium">Back</span>
        </button>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-red-500 p-8 text-white">
            <div className="flex items-center gap-3">
              <ShoppingCartIcon className="w-10 h-10" />
              <div>
                <h1 className="text-3xl font-bold">Book Food Package</h1>
                <p className="mt-2 opacity-90">Complete your booking for catering or bulk food orders</p>
              </div>
            </div>
          </div>

          {/* Selected Package Preview */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 border-b-2 border-gray-200">
            <h3 className="text-sm font-medium text-gray-700 mb-4 uppercase tracking-wide">Selected Package</h3>
            <div className="flex items-start gap-6 bg-white p-6 rounded-xl shadow-sm">
              {packageData.image_url && (
                <img 
                  src={packageData.image_url} 
                  alt={packageData.name}
                  className="w-32 h-32 object-cover rounded-lg shadow-md"
                />
              )}
              <div className="flex-1">
                <h4 className="text-2xl font-bold text-gray-900 mb-2">{packageData.name}</h4>
                <p className="text-gray-600 mb-3">{packageData.description}</p>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    👥 Serves {packageData.serves} people
                  </span>
                  {packageData.preparation_time && (
                    <span className="flex items-center gap-1">
                      ⏱️ {packageData.preparation_time} mins prep
                    </span>
                  )}
                  <span className="text-2xl font-bold text-orange-600">
                    ${parseFloat(packageData.price).toFixed(2)} <span className="text-sm font-normal">per package</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Number of Packages */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Packages <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="number_of_packages"
                min="1"
                max="50"
                value={formData.number_of_packages}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-lg"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Total serves: {packageData.serves * formData.number_of_packages} people
              </p>
            </div>

            {/* Service Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Service Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { value: 'delivery', label: 'Delivery', icon: '🚚', desc: 'Deliver to address' },
                  { value: 'pickup', label: 'Pickup', icon: '🏪', desc: 'Pick up yourself' },
                  { value: 'catering', label: 'Catering', icon: '🎉', desc: 'Full service setup' }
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
                    <span className="text-3xl mb-1">{type.icon}</span>
                    <span className="font-medium">{type.label}</span>
                    <span className="text-xs text-gray-500 mt-1">{type.desc}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {formData.service_type === 'catering' ? 'Event' : 'Booking'} Date <span className="text-red-500">*</span>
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
                  {formData.service_type === 'delivery' ? 'Delivery' : formData.service_type === 'pickup' ? 'Pickup' : 'Service'} Time <span className="text-red-500">*</span>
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

            {/* Catering Event Details */}
            {formData.service_type === 'catering' && (
              <div className="p-6 bg-purple-50 rounded-lg border border-purple-200 space-y-4">
                <h3 className="font-semibold text-gray-900">Event Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Event Type
                    </label>
                    <select
                      name="event_type"
                      value={formData.event_type}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    >
                      <option value="">Select Event Type</option>
                      <option value="wedding">Wedding</option>
                      <option value="birthday">Birthday Party</option>
                      <option value="corporate">Corporate Event</option>
                      <option value="party">Party/Celebration</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Number of Guests
                    </label>
                    <input
                      type="number"
                      name="guest_count"
                      min="1"
                      value={formData.guest_count}
                      onChange={handleChange}
                      placeholder="Expected number of guests"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Delivery Address */}
            {formData.service_type !== 'pickup' && (
              <div className="space-y-4 p-6 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <MapPinIcon className="w-5 h-5 text-blue-600" />
                  {formData.service_type === 'catering' ? 'Event Location' : 'Delivery Address'}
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

            {/* Customization and Special Requests */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Customization Requests
                </label>
                <textarea
                  name="customization_requests"
                  value={formData.customization_requests}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Any changes to the package items?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Requests
                </label>
                <textarea
                  name="special_requests"
                  value={formData.special_requests}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Any other special requests..."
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
                  placeholder="e.g., Vegetarian, Vegan, Halal (comma separated)"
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
                  placeholder="e.g., Nuts, Shellfish, Dairy (comma separated)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Pricing Summary */}
            <div className="p-6 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl border-2 border-orange-200 shadow-inner">
              <h3 className="font-bold text-gray-900 mb-4 text-lg">Booking Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {packageData.name} × {formData.number_of_packages}
                  </span>
                  <span className="font-medium">${pricing.subtotal.toFixed(2)}</span>
                </div>
                {pricing.deliveryFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="font-medium">${pricing.deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                {pricing.serviceFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Service Fee (15%)</span>
                    <span className="font-medium">${pricing.serviceFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax (8%)</span>
                  <span className="font-medium">${pricing.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-2xl font-bold text-gray-900 pt-4 border-t-2 border-orange-300">
                  <span>Total</span>
                  <span className="text-orange-600">${pricing.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex-1 px-6 py-4 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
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

            <p className="text-sm text-gray-500 text-center mt-4 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
              <span className="font-medium">📋 Note:</span> By completing this booking, you agree to our terms and conditions. 
              The provider will review and confirm your booking shortly.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FoodPackageBookingPage;
