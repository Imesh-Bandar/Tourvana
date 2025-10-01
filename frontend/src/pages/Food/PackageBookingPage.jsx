import React, { useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  ClockIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';

const PackageBookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const packageData = location.state?.package;
  const provider = location.state?.provider;

  const [loading, setLoading] = useState(false);
  const [bookingDetails, setBookingDetails] = useState({
    booking_date: '',
    delivery_time: '',
    service_type: 'delivery',
    delivery_address: '',
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: '',
    special_requests: '',
    dietary_restrictions: [],
    allergies: []
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBookingDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleArrayInputChange = (name, value) => {
    const values = value.split(',').map(item => item.trim()).filter(Boolean);
    setBookingDetails(prev => ({
      ...prev,
      [name]: values
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const bookingData = {
        package_id: packageData._id,
        ...bookingDetails,
        payment_method: 'cash'
      };

      const response = await api.foodBooking.createPackageBooking(bookingData);

      if (response.success) {
        toast.success('Package booking created successfully!');
        setTimeout(() => {
          navigate('/tourist/dashboard');
        }, 2000);
      }
    } catch (err) {
      console.error('Error creating package booking:', err);
      toast.error(err.message || 'Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!packageData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Package Selected</h2>
          <p className="text-gray-600 mb-4">Please select a package to continue with booking.</p>
          <button
            onClick={() => navigate('/food-packages')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Browse Packages
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5 mr-2" />
              <span>Back</span>
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Book Package</h1>
            <div className="w-20"></div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Booking Details</h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Service Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Service Type *
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="service_type"
                        value="delivery"
                        checked={bookingDetails.service_type === 'delivery'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      Delivery
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="service_type"
                        value="pickup"
                        checked={bookingDetails.service_type === 'pickup'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      Pickup
                    </label>
                  </div>
                </div>

                {/* Date and Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Booking Date *
                    </label>
                    <input
                      type="date"
                      name="booking_date"
                      value={bookingDetails.booking_date}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split('T')[0]}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {bookingDetails.service_type === 'delivery' ? 'Delivery' : 'Pickup'} Time *
                    </label>
                    <input
                      type="time"
                      name="delivery_time"
                      value={bookingDetails.delivery_time}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Delivery Address */}
                {bookingDetails.service_type === 'delivery' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Delivery Address *
                    </label>
                    <textarea
                      name="delivery_address"
                      value={bookingDetails.delivery_address}
                      onChange={handleInputChange}
                      required
                      rows="3"
                      placeholder="Enter your complete delivery address..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    ></textarea>
                  </div>
                )}

                {/* Contact Information */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Contact Information</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="contact_name"
                        value={bookingDetails.contact_name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="contact_phone"
                        value={bookingDetails.contact_phone}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="contact_email"
                      value={bookingDetails.contact_email}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Special Requirements */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Special Requirements</h3>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dietary Restrictions
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Vegetarian, Gluten-free (comma separated)"
                      value={bookingDetails.dietary_restrictions.join(', ')}
                      onChange={(e) => handleArrayInputChange('dietary_restrictions', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Allergies
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Nuts, Dairy, Shellfish (comma separated)"
                      value={bookingDetails.allergies.join(', ')}
                      onChange={(e) => handleArrayInputChange('allergies', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Special Requests
                    </label>
                    <textarea
                      name="special_requests"
                      value={bookingDetails.special_requests}
                      onChange={handleInputChange}
                      rows="3"
                      placeholder="Any special instructions or requests..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    ></textarea>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating Booking...' : 'Confirm Booking'}
                </button>
              </form>
            </div>
          </div>

          {/* Package Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Package Summary</h3>

              <div className="mb-4">
                <h4 className="font-semibold text-gray-900 mb-2">
                  {packageData.package_name}
                </h4>
                <p className="text-sm text-gray-600 mb-3">
                  {packageData.description}
                </p>
              </div>

              <div className="space-y-2 mb-4 text-sm">
                <div className="flex items-center text-gray-600">
                  <UserGroupIcon className="w-4 h-4 mr-2" />
                  <span>Serves {packageData.serves || 2}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <ClockIcon className="w-4 h-4 mr-2" />
                  <span>{packageData.preparation_time || '30-45 min'}</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-2">
                  <span>Package Price:</span>
                  <span className="font-semibold">${packageData.total_price || packageData.price}</span>
                </div>
                {bookingDetails.service_type === 'delivery' && (
                  <div className="flex justify-between items-center mb-2">
                    <span>Delivery Fee:</span>
                    <span>$5.00</span>
                  </div>
                )}
                <div className="flex justify-between items-center mb-2">
                  <span>Tax (8%):</span>
                  <span>${((packageData.total_price || packageData.price) * 0.08).toFixed(2)}</span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex justify-between items-center font-bold text-lg">
                    <span>Total:</span>
                    <span>${(
                      (packageData.total_price || packageData.price) +
                      (bookingDetails.service_type === 'delivery' ? 5 : 0) +
                      ((packageData.total_price || packageData.price) * 0.08)
                    ).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageBookingPage;