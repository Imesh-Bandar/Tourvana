import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { showError, showBookingSuccess, showValidationErrors } from '../../utils/notifications';
import {
  XMarkIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  ShoppingBagIcon
} from '@heroicons/react/24/outline';

const FoodBookingModal = ({ foodItem, onClose, onSuccess }) => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const [bookingData, setBookingData] = useState({
    delivery_date: '',
    delivery_time: '',
    quantity: 1,
    delivery_address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: user?.contact_number || '',
    special_requests: '',
    dietary_restrictions: []
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!bookingData.delivery_date || !bookingData.delivery_time) {
      showError('Please select delivery date and time');
      return;
    }

    if (!bookingData.contact_name || !bookingData.contact_email || !bookingData.contact_phone) {
      showError('Please fill in all contact information');
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        provider_id: foodItem.provider_id || foodItem.food_provider_id,
        items: [{
          menu_item_id: foodItem._id || foodItem.id,
          quantity: parseInt(bookingData.quantity),
          price_per_item: parseFloat(foodItem.price || foodItem.discounted_price || 0),
          subtotal: parseFloat(foodItem.price || foodItem.discounted_price || 0) * parseInt(bookingData.quantity)
        }],
        delivery_address: bookingData.delivery_address,
        booking_date: bookingData.delivery_date,
        delivery_time: bookingData.delivery_time,
        contact_name: bookingData.contact_name,
        contact_email: bookingData.contact_email,
        contact_phone: bookingData.contact_phone,
        special_requests: bookingData.special_requests,
        dietary_restrictions: bookingData.dietary_restrictions
      };

      const response = await api.foodBooking.createFoodBooking(orderData);

      if (response.success) {
        showBookingSuccess('food', response.data);
        if (onSuccess) onSuccess(response.data.order);
        onClose();
      }
    } catch (error) {
      console.error('Food booking error:', error);
      showError(error.message || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    const price = parseFloat(foodItem.price || foodItem.discounted_price || 0);
    const quantity = parseInt(bookingData.quantity) || 1;
    const subtotal = price * quantity;
    const deliveryFee = 5.00;
    return subtotal + deliveryFee;
  };

  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>

        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Order Food</h3>
              <p className="text-sm text-gray-600 mt-1">{foodItem?.name || foodItem?.display_name}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Quantity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <ShoppingBagIcon className="w-4 h-4 inline mr-1" />
                Quantity *
              </label>
              <input
                type="number"
                required
                min="1"
                max="100"
                value={bookingData.quantity}
                onChange={(e) => setBookingData({ ...bookingData, quantity: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Delivery Date & Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <CalendarIcon className="w-4 h-4 inline mr-1" />
                  Delivery Date *
                </label>
                <input
                  type="date"
                  required
                  min={getTomorrowDate()}
                  value={bookingData.delivery_date}
                  onChange={(e) => setBookingData({ ...bookingData, delivery_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <ClockIcon className="w-4 h-4 inline mr-1" />
                  Delivery Time *
                </label>
                <input
                  type="time"
                  required
                  value={bookingData.delivery_time}
                  onChange={(e) => setBookingData({ ...bookingData, delivery_time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* Delivery Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <MapPinIcon className="w-4 h-4 inline mr-1" />
                Delivery Address *
              </label>
              <input
                type="text"
                required
                placeholder="Street Address"
                value={bookingData.delivery_address.street}
                onChange={(e) => setBookingData({ 
                  ...bookingData, 
                  delivery_address: { ...bookingData.delivery_address, street: e.target.value }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 mb-2"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={bookingData.delivery_address.city}
                  onChange={(e) => setBookingData({ 
                    ...bookingData, 
                    delivery_address: { ...bookingData.delivery_address, city: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={bookingData.delivery_address.state}
                  onChange={(e) => setBookingData({ 
                    ...bookingData, 
                    delivery_address: { ...bookingData.delivery_address, state: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <input
                  type="text"
                  required
                  placeholder="ZIP Code"
                  value={bookingData.delivery_address.zipCode}
                  onChange={(e) => setBookingData({ 
                    ...bookingData, 
                    delivery_address: { ...bookingData.delivery_address, zipCode: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
                <input
                  type="text"
                  required
                  placeholder="Country"
                  value={bookingData.delivery_address.country}
                  onChange={(e) => setBookingData({ 
                    ...bookingData, 
                    delivery_address: { ...bookingData.delivery_address, country: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={bookingData.contact_name}
                  onChange={(e) => setBookingData({ ...bookingData, contact_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Email *
                </label>
                <input
                  type="email"
                  required
                  value={bookingData.contact_email}
                  onChange={(e) => setBookingData({ ...bookingData, contact_email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={bookingData.contact_phone}
                  onChange={(e) => setBookingData({ ...bookingData, contact_phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* Special Requests */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Special Requests
              </label>
              <textarea
                rows="2"
                value={bookingData.special_requests}
                onChange={(e) => setBookingData({ ...bookingData, special_requests: e.target.value })}
                placeholder="Any special requirements..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              ></textarea>
            </div>

            {/* Total */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Subtotal:</span>
                <span>${(parseFloat(foodItem.price || 0) * parseInt(bookingData.quantity || 1)).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Delivery Fee:</span>
                <span>$5.00</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 border-t pt-2">
                <span>Total:</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FoodBookingModal;
