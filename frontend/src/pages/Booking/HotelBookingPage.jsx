import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import Alert from '../../components/common/Alert';
import {
  CalendarDaysIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  CurrencyDollarIcon,
  ArrowLeftIcon,
  PlusIcon,
  MinusIcon,
  CheckIcon
} from '@heroicons/react/24/outline';

const HotelBookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const provider = location.state?.provider;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [selectedRooms, setSelectedRooms] = useState({});

  const [bookingDetails, setBookingDetails] = useState({
    check_in_date: '',
    check_out_date: '',
    number_of_guests: 1,
    guests: [],
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: '',
    special_requests: '',
    room_preferences: [],
    early_checkin_requested: false,
    late_checkout_requested: false
  });

  useEffect(() => {
    if (provider) {
      fetchRooms();
    }
  }, [provider]);

  useEffect(() => {
    // Update guests array when number of guests changes
    const currentGuests = bookingDetails.guests;
    const newGuests = [];
    
    for (let i = 0; i < bookingDetails.number_of_guests; i++) {
      if (currentGuests[i]) {
        newGuests.push(currentGuests[i]);
      } else {
        newGuests.push({
          name: i === 0 ? bookingDetails.contact_name : '',
          age: '',
          id_type: '',
          id_number: '',
          special_requirements: ''
        });
      }
    }
    
    setBookingDetails(prev => ({
      ...prev,
      guests: newGuests
    }));
  }, [bookingDetails.number_of_guests]);

  const fetchRooms = async () => {
    try {
      setRoomsLoading(true);
      // Fetch rooms for this hotel manager
      const response = await api.get('/rooms', {
        params: { manager_id: provider._id }
      });
      
      if (response.success) {
        setRooms(response.data.rooms || []);
      }
    } catch (err) {
      console.error('Error fetching rooms:', err);
      setError('Failed to load rooms');
    } finally {
      setRoomsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setBookingDetails(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleGuestChange = (index, field, value) => {
    setBookingDetails(prev => {
      const newGuests = [...prev.guests];
      newGuests[index] = {
        ...newGuests[index],
        [field]: value
      };
      return {
        ...prev,
        guests: newGuests
      };
    });
  };

  const handleArrayInputChange = (name, value) => {
    const values = value.split(',').map(item => item.trim()).filter(Boolean);
    setBookingDetails(prev => ({
      ...prev,
      [name]: values
    }));
  };

  const handleRoomSelection = (roomId, increment = true) => {
    setSelectedRooms(prev => {
      const newSelection = { ...prev };
      if (increment) {
        newSelection[roomId] = (newSelection[roomId] || 0) + 1;
      } else {
        if (newSelection[roomId] > 0) {
          newSelection[roomId] -= 1;
          if (newSelection[roomId] === 0) {
            delete newSelection[roomId];
          }
        }
      }
      return newSelection;
    });
  };

  const getSelectedRoomsArray = () => {
    return Object.entries(selectedRooms).map(([roomId, count]) => {
      const room = rooms.find(r => r._id === roomId);
      return {
        room_id: roomId,
        number_of_rooms: count,
        room_type: room?.room_type,
        price_per_night: room?.price_per_night
      };
    }).filter(room => room.number_of_rooms > 0);
  };

  const calculateNights = () => {
    if (!bookingDetails.check_in_date || !bookingDetails.check_out_date) return 0;
    const checkIn = new Date(bookingDetails.check_in_date);
    const checkOut = new Date(bookingDetails.check_out_date);
    const timeDiff = checkOut.getTime() - checkIn.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  };

  const calculateSubtotal = () => {
    const nights = calculateNights();
    return getSelectedRoomsArray().reduce((total, room) => {
      return total + (room.price_per_night * room.number_of_rooms * nights);
    }, 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const earlyCheckinFee = bookingDetails.early_checkin_requested ? 20 : 0;
    const lateCheckoutFee = bookingDetails.late_checkout_requested ? 25 : 0;
    const tax = subtotal * 0.12; // 12% tax
    const serviceCharge = subtotal * 0.05; // 5% service charge
    
    return subtotal + earlyCheckinFee + lateCheckoutFee + tax + serviceCharge;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const selectedRoomsArray = getSelectedRoomsArray();
      if (selectedRoomsArray.length === 0) {
        setError('Please select at least one room');
        return;
      }

      const bookingData = {
        hotel_manager_id: provider._id,
        rooms: selectedRoomsArray,
        check_in_date: bookingDetails.check_in_date,
        check_out_date: bookingDetails.check_out_date,
        number_of_guests: bookingDetails.number_of_guests,
        guests: bookingDetails.guests.filter(guest => guest.name.trim()),
        contact_name: bookingDetails.contact_name,
        contact_email: bookingDetails.contact_email,
        contact_phone: bookingDetails.contact_phone,
        special_requests: bookingDetails.special_requests,
        room_preferences: bookingDetails.room_preferences,
        early_checkin_requested: bookingDetails.early_checkin_requested,
        late_checkout_requested: bookingDetails.late_checkout_requested
      };

      const response = await api.hotelBooking.createBooking(bookingData);

      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/tourist/dashboard');
        }, 2000);
      }
    } catch (err) {
      console.error('Error creating hotel booking:', err);
      setError(err.message || 'Failed to create hotel booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!provider) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Provider Selected</h2>
          <p className="text-gray-600 mb-4">Please select a hotel manager to book a room.</p>
          <button
            onClick={() => navigate('/home')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Browse Providers
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-md p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BuildingOfficeIcon className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Submitted!</h2>
          <p className="text-gray-600 mb-4">
            Your hotel booking has been submitted. You will receive a confirmation email once the hotel manager reviews your booking.
          </p>
          <p className="text-sm text-gray-500">Redirecting to your dashboard...</p>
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
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900">
                {provider.roles?.hotel_manager?.hotel_name || provider.name}
              </h1>
              <p className="text-gray-600">Book Hotel Rooms</p>
            </div>
            <div className="w-20"></div>
          </div>
        </div>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <Alert 
            type="error" 
            message={error} 
            onClose={() => setError(null)}
            autoClose={true}
            duration={5000}
          />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Rooms List */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Available Rooms</h2>
            
            {roomsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading rooms...</p>
              </div>
            ) : rooms.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600">No rooms available</p>
              </div>
            ) : (
              <div className="space-y-6">
                {rooms.map((room) => {
                  const selectedCount = selectedRooms[room._id] || 0;
                  
                  return (
                    <div key={room._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                      <div className="flex">
                        {room.images && room.images.length > 0 && (
                          <img
                            src={room.images[0]}
                            alt={room.room_type}
                            className="w-64 h-48 object-cover"
                          />
                        )}
                        <div className="flex-1 p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-2 capitalize">
                                {room.room_type} Room
                              </h3>
                              <p className="text-gray-600 mb-3">{room.description}</p>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-orange-600">
                                ${room.price_per_night}
                              </div>
                              <div className="text-sm text-gray-500">per night</div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                            <div className="flex items-center text-gray-700">
                              <UserGroupIcon className="w-4 h-4 mr-2" />
                              <span>Capacity: {room.capacity || 2}</span>
                            </div>
                            <div className="flex items-center text-gray-700">
                              <BuildingOfficeIcon className="w-4 h-4 mr-2" />
                              <span>{room.location}</span>
                            </div>
                          </div>
                          
                          {room.amenities && room.amenities.length > 0 && (
                            <div className="mb-4">
                              <p className="text-sm font-medium text-gray-900 mb-2">Amenities:</p>
                              <div className="flex flex-wrap gap-2">
                                {room.amenities.map((amenity, idx) => (
                                  <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                                    {amenity}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between">
                            {selectedCount > 0 ? (
                              <div className="flex items-center space-x-3">
                                <button
                                  onClick={() => handleRoomSelection(room._id, false)}
                                  className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors"
                                >
                                  <MinusIcon className="w-4 h-4" />
                                </button>
                                <span className="text-lg font-semibold px-4">{selectedCount} room{selectedCount > 1 ? 's' : ''}</span>
                                <button
                                  onClick={() => handleRoomSelection(room._id, true)}
                                  className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors"
                                >
                                  <PlusIcon className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleRoomSelection(room._id, true)}
                                disabled={!room.is_available}
                                className={`px-6 py-2 rounded-lg transition-colors ${
                                  room.is_available
                                    ? 'bg-orange-500 text-white hover:bg-orange-600'
                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                }`}
                              >
                                {room.is_available ? 'Select Room' : 'Not Available'}
                              </button>
                            )}
                            
                            {selectedCount > 0 && (
                              <div className="flex items-center text-green-600">
                                <CheckIcon className="w-5 h-5 mr-1" />
                                <span className="font-medium">Selected</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Booking Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Booking Details</h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Check-in/Check-out Dates */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Check-in Date *
                    </label>
                    <input
                      type="date"
                      name="check_in_date"
                      value={bookingDetails.check_in_date}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split('T')[0]}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Check-out Date *
                    </label>
                    <input
                      type="date"
                      name="check_out_date"
                      value={bookingDetails.check_out_date}
                      onChange={handleInputChange}
                      min={bookingDetails.check_in_date || new Date().toISOString().split('T')[0]}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>

                {calculateNights() > 0 && (
                  <p className="text-sm text-gray-600">
                    {calculateNights()} night{calculateNights() > 1 ? 's' : ''}
                  </p>
                )}

                {/* Number of Guests */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Number of Guests *
                  </label>
                  <input
                    type="number"
                    name="number_of_guests"
                    value={bookingDetails.number_of_guests}
                    onChange={handleInputChange}
                    min="1"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  />
                </div>

                {/* Contact Information */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Contact Information</h4>
                  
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>

                {/* Guest Information */}
                {bookingDetails.number_of_guests > 1 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900">Guest Information</h4>
                    {bookingDetails.guests.slice(0, Math.min(3, bookingDetails.number_of_guests)).map((guest, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-3">
                        <h5 className="font-medium text-gray-900 mb-2">Guest {index + 1}</h5>
                        <div className="space-y-2">
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={guest.name}
                            onChange={(e) => handleGuestChange(index, 'name', e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                          />
                          <input
                            type="number"
                            placeholder="Age"
                            value={guest.age}
                            onChange={(e) => handleGuestChange(index, 'age', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                          />
                        </div>
                      </div>
                    ))}
                    {bookingDetails.number_of_guests > 3 && (
                      <p className="text-sm text-gray-600">
                        Additional guest details can be provided later.
                      </p>
                    )}
                  </div>
                )}

                {/* Additional Options */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Additional Options</h4>
                  
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="early_checkin_requested"
                      checked={bookingDetails.early_checkin_requested}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 text-sm text-gray-700">
                      Early Check-in (+$20)
                    </label>
                  </div>
                  
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="late_checkout_requested"
                      checked={bookingDetails.late_checkout_requested}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 text-sm text-gray-700">
                      Late Check-out (+$25)
                    </label>
                  </div>
                </div>

                {/* Room Preferences */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Room Preferences
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., High floor, Ocean view (comma separated)"
                    value={bookingDetails.room_preferences.join(', ')}
                    onChange={(e) => handleArrayInputChange('room_preferences', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  />
                </div>

                {/* Special Requests */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Special Requests
                  </label>
                  <textarea
                    name="special_requests"
                    value={bookingDetails.special_requests}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Any special requests or notes..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  ></textarea>
                </div>

                {/* Selected Rooms Summary */}
                {getSelectedRoomsArray().length > 0 && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-2">Selected Rooms</h4>
                    {getSelectedRoomsArray().map((room, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>{room.number_of_rooms}x {room.room_type}</span>
                        <span>${(room.price_per_night * room.number_of_rooms * calculateNights()).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Total */}
                {getSelectedRoomsArray().length > 0 && calculateNights() > 0 && (
                  <div className="border-t pt-4">
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>${calculateSubtotal().toFixed(2)}</span>
                      </div>
                      {bookingDetails.early_checkin_requested && (
                        <div className="flex justify-between">
                          <span>Early Check-in:</span>
                          <span>$20.00</span>
                        </div>
                      )}
                      {bookingDetails.late_checkout_requested && (
                        <div className="flex justify-between">
                          <span>Late Check-out:</span>
                          <span>$25.00</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Tax (12%):</span>
                        <span>${(calculateSubtotal() * 0.12).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Service Charge (5%):</span>
                        <span>${(calculateSubtotal() * 0.05).toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center font-bold text-lg mt-2 pt-2 border-t">
                      <span>Total:</span>
                      <span>${calculateTotal().toFixed(2)}</span>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || getSelectedRoomsArray().length === 0}
                  className="w-full py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Booking...' : 'Book Rooms'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelBookingPage;