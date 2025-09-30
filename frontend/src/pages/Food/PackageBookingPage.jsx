import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  MapPinIcon,
  ClockIcon,
  CreditCardIcon,
  TruckIcon,
  BuildingStorefrontIcon,
  UserIcon,
  CheckIcon
} from '@heroicons/react/24/outline';
import { foodBookingAPI } from '../../services/api';
import { getUnsplashImage } from '../../utils/imageUtils';

const PackageBookingPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [packageData] = useState(location.state?.package || null);
  const [serviceType, setServiceType] = useState('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);

  if (!packageData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Package Not Found</h2>
          <p className="text-gray-600 mb-6">Please select a package to book.</p>
          <button
            onClick={() => navigate('/food-packages')}
            className="btn-primary px-6 py-3 font-semibold"
          >
            Browse Packages
          </button>
        </div>
      </div>
    );
  }

  const getDeliveryFee = () => {
    return serviceType === 'delivery' ? 3.99 : 0;
  };

  const getTax = () => {
    const subtotal = packageData.discounted_price || packageData.total_price;
    return (subtotal + getDeliveryFee()) * 0.08; // 8% tax
  };

  const getTotal = () => {
    const subtotal = packageData.discounted_price || packageData.total_price;
    return subtotal + getDeliveryFee() + getTax();
  };

  const handleBooking = async () => {
    if (serviceType === 'delivery' && !deliveryAddress) {
      alert('Please enter a delivery address');
      return;
    }

    if (!contactNumber) {
      alert('Please enter your contact number');
      return;
    }

    setLoading(true);
    try {
      const bookingData = {
        package_id: packageData._id,
        service_type: serviceType,
        delivery_address: serviceType === 'delivery' ? deliveryAddress : 'N/A',
        contact_number: contactNumber,
        special_requests: specialRequests,
        total_amount: getTotal()
      };

      // Use food booking API for package bookings
      const response = await foodBookingAPI.createBooking(bookingData);
      
      if (response.success) {
        alert(`Package booked successfully! Order ID: ${response.data.booking.booking_number}`);
        navigate('/tourist/dashboard');
      }
    } catch (error) {
      console.error('Booking error:', error);
      alert(error.message || 'Failed to book package');
    } finally {
      setLoading(false);
    }
  };

  const packageImage = getUnsplashImage('food', 400, 200, 'food-package');
  const discount = packageData.discounted_price ? 
    Math.round(((packageData.total_price - packageData.discounted_price) / packageData.total_price) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeftIcon className="w-6 h-6 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Book Package</h1>
              <p className="text-gray-600">Complete your order details</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Package Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="flex">
                <div className="w-32 h-32 flex-shrink-0">
                  <img
                    src={packageData.image_url || packageImage}
                    alt={packageData.display_name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {packageData.display_name || packageData.package_name}
                    </h3>
                    {discount > 0 && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-red-500 text-white">
                        {discount}% OFF
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mb-3">
                    {packageData.description || 'Delicious meal package'}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <ClockIcon className="w-4 h-4" />
                      <span>30-45 min</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <StarIcon className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span>4.5 rating</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Service Type Selection */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Type</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { value: 'delivery', label: 'Delivery', icon: TruckIcon, desc: 'Delivered to your door' },
                  { value: 'pickup', label: 'Pickup', icon: BuildingStorefrontIcon, desc: 'Collect from restaurant' },
                  { value: 'dine_in', label: 'Dine In', icon: UserIcon, desc: 'Eat at restaurant' }
                ].map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.value}
                      onClick={() => setServiceType(option.value)}
                      className={`p-4 rounded-lg border-2 transition-colors text-left ${
                        serviceType === option.value
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <Icon className={`w-6 h-6 ${serviceType === option.value ? 'text-orange-500' : 'text-gray-400'}`} />
                        <span className="font-semibold">{option.label}</span>
                      </div>
                      <p className="text-sm text-gray-600">{option.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Number *
                  </label>
                  <input
                    type="tel"
                    placeholder="Enter your phone number..."
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            {serviceType === 'delivery' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery Address</h3>
                <div className="relative">
                  <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <textarea
                    placeholder="Enter your complete delivery address..."
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    rows={3}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                    required
                  />
                </div>
              </div>
            )}

            {/* Special Requests */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Special Requests</h3>
              <textarea
                placeholder="Any special instructions for your order..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              />
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Package Price</span>
                  <span className="font-semibold">
                    ${(packageData.discounted_price || packageData.total_price).toFixed(2)}
                  </span>
                </div>
                
                {serviceType === 'delivery' && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="font-semibold">${getDeliveryFee().toFixed(2)}</span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-semibold">${getTax().toFixed(2)}</span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Total</span>
                    <span className="text-2xl font-bold text-orange-600">
                      ${getTotal().toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleBooking}
                disabled={loading || !packageData.is_available || (serviceType === 'delivery' && !deliveryAddress) || !contactNumber}
                className="w-full btn-primary py-4 font-semibold text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <>
                    <CreditCardIcon className="w-5 h-5" />
                    Complete Booking
                  </>
                )}
              </button>

              <div className="mt-4 text-center text-sm text-gray-500">
                <p>Estimated preparation: 30-45 minutes</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageBookingPage;