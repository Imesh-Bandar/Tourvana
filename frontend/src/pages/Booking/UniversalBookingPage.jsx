import React, { useState, useEffect, useContext } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  CalendarIcon,
  ClockIcon,
  UserGroupIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  PhoneIcon,
  EnvelopeIcon,
  DocumentTextIcon,
  ShoppingBagIcon,
  TicketIcon,
  BuildingOfficeIcon,
  GlobeAltIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  SparklesIcon,
  ShieldCheckIcon,
  TagIcon,
  ArrowLeftIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { CheckIcon } from '@heroicons/react/24/solid';

const UniversalBookingPage = () => {
  const { providerType, providerId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [currentStep, setCurrentStep] = useState(1);
  const [provider, setProvider] = useState(location.state?.provider || null);
  const [selectedService, setSelectedService] = useState(location.state?.service || null);
  const [selectedOffer, setSelectedOffer] = useState(location.state?.offer || null);
  const [loading, setLoading] = useState(false);

  // Booking form data
  const [bookingData, setBookingData] = useState({
    // Common fields
    service_date: '',
    service_time: '',
    location: '',
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: user?.phone || '',
    special_requests: '',
    
    // Provider-specific fields
    // Food Provider
    delivery_address: '',
    meal_type: '',
    quantity: 1,
    dietary_restrictions: '',
    
    // Event Manager
    event_type: '',
    venue_address: '',
    number_of_guests: 50,
    event_duration: 4,
    decoration_theme: '',
    catering_required: false,
    
    // Hotel Manager
    check_in_date: '',
    check_out_date: '',
    number_of_rooms: 1,
    number_of_guests: 2,
    room_type: 'standard',
    breakfast_included: false,
    
    // Tour Guide
    tour_package: '',
    pickup_location: '',
    number_of_tourists: 1,
    tour_duration: 1,
    language_preference: 'English',
    transportation_included: true,
    
    // Payment
    payment_method: 'cash',
    promo_code: '',
    total_amount: 0
  });

  const steps = [
    { id: 1, name: 'Service Selection', icon: ShoppingBagIcon },
    { id: 2, name: 'Booking Details', icon: DocumentTextIcon },
    { id: 3, name: 'Review & Confirm', icon: CheckCircleIcon }
  ];

  const providerConfig = {
    food_provider: {
      icon: '🍔',
      color: 'orange',
      fields: ['delivery_address', 'meal_type', 'quantity', 'dietary_restrictions'],
      title: 'Food Order Booking',
      description: 'Order delicious food from the best providers'
    },
    event_manager: {
      icon: '🎉',
      color: 'purple',
      fields: ['event_type', 'venue_address', 'number_of_guests', 'event_duration', 'decoration_theme'],
      title: 'Event Booking',
      description: 'Book your special event with professional managers'
    },
    hotel_manager: {
      icon: '🏨',
      color: 'blue',
      fields: ['check_in_date', 'check_out_date', 'number_of_rooms', 'room_type'],
      title: 'Hotel Reservation',
      description: 'Book comfortable accommodations for your stay'
    },
    tour_guide: {
      icon: '🗺️',
      color: 'green',
      fields: ['tour_package', 'pickup_location', 'number_of_tourists', 'language_preference'],
      title: 'Tour Booking',
      description: 'Book exciting tours with expert guides'
    }
  };

  useEffect(() => {
    if (!provider) {
      fetchProviderDetails();
    } else {
      calculateTotalAmount();
    }
  }, [providerId, bookingData.quantity, bookingData.number_of_guests, bookingData.number_of_rooms, bookingData.number_of_tourists]);

  const fetchProviderDetails = async () => {
    try {
      const response = await api.profile.getProfileById(providerId);
      if (response.success) {
        setProvider(response.data.user);
      }
    } catch (error) {
      console.error('Error fetching provider:', error);
      toast.error('Failed to load provider details');
    }
  };

  const calculateTotalAmount = () => {
    let amount = 0;
    const basePrice = selectedService?.price || selectedOffer?.discounted_price || 100;

    switch (providerType) {
      case 'food_provider':
        amount = basePrice * bookingData.quantity;
        break;
      case 'event_manager':
        amount = basePrice * bookingData.number_of_guests;
        break;
      case 'hotel_manager':
        const nights = calculateNights();
        amount = basePrice * bookingData.number_of_rooms * nights;
        break;
      case 'tour_guide':
        amount = basePrice * bookingData.number_of_tourists;
        break;
      default:
        amount = basePrice;
    }

    // Apply promo code discount if any
    if (bookingData.promo_code) {
      amount = amount * 0.9; // 10% discount for demo
    }

    setBookingData(prev => ({ ...prev, total_amount: amount }));
  };

  const calculateNights = () => {
    if (!bookingData.check_in_date || !bookingData.check_out_date) return 1;
    const checkIn = new Date(bookingData.check_in_date);
    const checkOut = new Date(bookingData.check_out_date);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    return nights > 0 ? nights : 1;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setBookingData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        if (!selectedService && !selectedOffer) {
          toast.error('Please select a service or offer');
          return false;
        }
        return true;
      
      case 2:
        // Common validation
        if (!bookingData.contact_name || !bookingData.contact_email || !bookingData.contact_phone) {
          toast.error('Please fill in all contact information');
          return false;
        }
        
        // Provider-specific validation
        switch (providerType) {
          case 'food_provider':
            if (!bookingData.delivery_address || !bookingData.meal_type) {
              toast.error('Please provide delivery address and meal type');
              return false;
            }
            break;
          case 'event_manager':
            if (!bookingData.event_type || !bookingData.venue_address || !bookingData.service_date) {
              toast.error('Please provide event details');
              return false;
            }
            break;
          case 'hotel_manager':
            if (!bookingData.check_in_date || !bookingData.check_out_date) {
              toast.error('Please select check-in and check-out dates');
              return false;
            }
            break;
          case 'tour_guide':
            if (!bookingData.pickup_location || !bookingData.service_date) {
              toast.error('Please provide pickup location and tour date');
              return false;
            }
            break;
        }
        return true;
      
      default:
        return true;
    }
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 3));
    }
  };

  const handlePreviousStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmitBooking = async () => {
    try {
      setLoading(true);
      
      // Prepare booking data based on provider type
      const bookingPayload = {
        provider_id: providerId,
        provider_type: providerType,
        service_id: selectedService?.id || selectedOffer?.id,
        service_name: selectedService?.name || selectedOffer?.name,
        ...bookingData
      };

      // Make API call to create booking
      const response = await api.booking.createBooking(bookingPayload);
      
      if (response.success) {
        // Send notification to provider
        await sendBookingNotification(response.data.booking);
        
        toast.success('Booking created successfully!');
        navigate('/tourist/dashboard');
      }
    } catch (error) {
      console.error('Booking error:', error);
      toast.error('Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const sendBookingNotification = async (booking) => {
    try {
      const notificationData = {
        user_id: providerId,
        type: 'booking_request',
        title: 'New Booking Request',
        message: `You have received a new booking request from ${bookingData.contact_name}`,
        booking_id: booking._id,
        metadata: {
          tourist_name: bookingData.contact_name,
          service: selectedService?.name || selectedOffer?.name,
          date: bookingData.service_date || bookingData.check_in_date
        }
      };
      
      await api.notification.create(notificationData);
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  };

  const config = providerConfig[providerType];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-6 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            Back
          </button>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl">{config.icon}</span>
                <h1 className="text-2xl font-bold text-gray-900">{config.title}</h1>
              </div>
              <p className="text-gray-600">{config.description}</p>
            </div>
            
            {provider && (
              <div className="text-right">
                <p className="text-sm text-gray-500">Booking with</p>
                <p className="text-lg font-semibold text-gray-900">{provider.business_name || provider.name}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-center mb-8">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    currentStep >= step.id
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {currentStep > step.id ? (
                    <CheckIcon className="w-6 h-6" />
                  ) : (
                    <step.icon className="w-6 h-6" />
                  )}
                </div>
                <p className={`mt-2 text-sm font-medium ${
                  currentStep >= step.id ? 'text-orange-600' : 'text-gray-500'
                }`}>
                  {step.name}
                </p>
              </div>
              {index < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-4 ${
                  currentStep > step.id ? 'bg-orange-500' : 'bg-gray-200'
                }`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step Content */}
        <div className="max-w-4xl mx-auto">
          {/* Step 1: Service Selection */}
          {currentStep === 1 && (
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Select Service or Offer</h2>
              
              {selectedService ? (
                <div className="border-2 border-orange-500 rounded-xl p-6 bg-orange-50">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <SparklesIcon className="w-5 h-5 text-orange-500" />
                        <span className="text-sm font-semibold text-orange-600">Selected Service</span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{selectedService.name}</h3>
                      <p className="text-gray-600 mb-4">{selectedService.description}</p>
                      <p className="text-2xl font-bold text-orange-600">${selectedService.price}</p>
                    </div>
                    <button
                      onClick={() => navigate(-1)}
                      className="text-sm text-gray-500 hover:text-gray-700"
                    >
                      Change
                    </button>
                  </div>
                </div>
              ) : selectedOffer ? (
                <div className="border-2 border-red-500 rounded-xl p-6 bg-red-50">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <TagIcon className="w-5 h-5 text-red-500" />
                        <span className="text-sm font-semibold text-red-600">Selected Offer</span>
                        <span className="px-2 py-1 bg-red-500 text-white rounded-full text-xs font-bold">
                          {selectedOffer.discount_percentage}% OFF
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{selectedOffer.name}</h3>
                      <p className="text-gray-600 mb-4">{selectedOffer.description}</p>
                      <div className="flex items-center gap-3">
                        <p className="text-gray-400 line-through">${selectedOffer.original_price}</p>
                        <p className="text-2xl font-bold text-green-600">${selectedOffer.discounted_price}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(-1)}
                      className="text-sm text-gray-500 hover:text-gray-700"
                    >
                      Change
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <InformationCircleIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">No service selected</p>
                  <button
                    onClick={() => navigate(-1)}
                    className="px-6 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600"
                  >
                    Go Back to Select Service
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Booking Details */}
          {currentStep === 2 && (
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Booking Details</h2>
              
              <div className="space-y-6">
                {/* Common Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(providerType !== 'hotel_manager') && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <CalendarIcon className="inline w-4 h-4 mr-1" />
                          Service Date
                        </label>
                        <input
                          type="date"
                          name="service_date"
                          value={bookingData.service_date}
                          onChange={handleInputChange}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <ClockIcon className="inline w-4 h-4 mr-1" />
                          Service Time
                        </label>
                        <input
                          type="time"
                          name="service_time"
                          value={bookingData.service_time}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Provider-specific Fields */}
                {providerType === 'food_provider' && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Meal Type
                        </label>
                        <select
                          name="meal_type"
                          value={bookingData.meal_type}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="">Select meal type</option>
                          <option value="breakfast">Breakfast</option>
                          <option value="lunch">Lunch</option>
                          <option value="dinner">Dinner</option>
                          <option value="snacks">Snacks</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Quantity
                        </label>
                        <input
                          type="number"
                          name="quantity"
                          value={bookingData.quantity}
                          onChange={handleInputChange}
                          min="1"
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <MapPinIcon className="inline w-4 h-4 mr-1" />
                        Delivery Address
                      </label>
                      <textarea
                        name="delivery_address"
                        value={bookingData.delivery_address}
                        onChange={handleInputChange}
                        rows="2"
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        placeholder="Enter your delivery address"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Dietary Restrictions (Optional)
                      </label>
                      <input
                        type="text"
                        name="dietary_restrictions"
                        value={bookingData.dietary_restrictions}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        placeholder="e.g., Vegetarian, Vegan, Gluten-free"
                      />
                    </div>
                  </>
                )}

                {providerType === 'event_manager' && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Event Type
                        </label>
                        <select
                          name="event_type"
                          value={bookingData.event_type}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="">Select event type</option>
                          <option value="wedding">Wedding</option>
                          <option value="birthday">Birthday Party</option>
                          <option value="corporate">Corporate Event</option>
                          <option value="conference">Conference</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <UserGroupIcon className="inline w-4 h-4 mr-1" />
                          Number of Guests
                        </label>
                        <input
                          type="number"
                          name="number_of_guests"
                          value={bookingData.number_of_guests}
                          onChange={handleInputChange}
                          min="1"
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Event Duration (hours)
                        </label>
                        <input
                          type="number"
                          name="event_duration"
                          value={bookingData.event_duration}
                          onChange={handleInputChange}
                          min="1"
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Decoration Theme
                        </label>
                        <input
                          type="text"
                          name="decoration_theme"
                          value={bookingData.decoration_theme}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                          placeholder="e.g., Romantic, Modern, Traditional"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <MapPinIcon className="inline w-4 h-4 mr-1" />
                        Venue Address
                      </label>
                      <textarea
                        name="venue_address"
                        value={bookingData.venue_address}
                        onChange={handleInputChange}
                        rows="2"
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        placeholder="Enter venue address"
                      />
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        name="catering_required"
                        checked={bookingData.catering_required}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                      />
                      <label className="ml-2 block text-sm text-gray-700">
                        Catering Required
                      </label>
                    </div>
                  </>
                )}

                {providerType === 'hotel_manager' && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <CalendarIcon className="inline w-4 h-4 mr-1" />
                          Check-in Date
                        </label>
                        <input
                          type="date"
                          name="check_in_date"
                          value={bookingData.check_in_date}
                          onChange={handleInputChange}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <CalendarIcon className="inline w-4 h-4 mr-1" />
                          Check-out Date
                        </label>
                        <input
                          type="date"
                          name="check_out_date"
                          value={bookingData.check_out_date}
                          onChange={handleInputChange}
                          min={bookingData.check_in_date || new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Room Type
                        </label>
                        <select
                          name="room_type"
                          value={bookingData.room_type}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="standard">Standard</option>
                          <option value="deluxe">Deluxe</option>
                          <option value="suite">Suite</option>
                          <option value="executive">Executive</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Number of Rooms
                        </label>
                        <input
                          type="number"
                          name="number_of_rooms"
                          value={bookingData.number_of_rooms}
                          onChange={handleInputChange}
                          min="1"
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <UserGroupIcon className="inline w-4 h-4 mr-1" />
                          Number of Guests
                        </label>
                        <input
                          type="number"
                          name="number_of_guests"
                          value={bookingData.number_of_guests}
                          onChange={handleInputChange}
                          min="1"
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        name="breakfast_included"
                        checked={bookingData.breakfast_included}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                      />
                      <label className="ml-2 block text-sm text-gray-700">
                        Include Breakfast
                      </label>
                    </div>
                  </>
                )}

                {providerType === 'tour_guide' && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Tour Package
                        </label>
                        <input
                          type="text"
                          name="tour_package"
                          value={bookingData.tour_package || selectedService?.name || ''}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                          placeholder="Enter tour package name"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <UserGroupIcon className="inline w-4 h-4 mr-1" />
                          Number of Tourists
                        </label>
                        <input
                          type="number"
                          name="number_of_tourists"
                          value={bookingData.number_of_tourists}
                          onChange={handleInputChange}
                          min="1"
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Tour Duration (days)
                        </label>
                        <input
                          type="number"
                          name="tour_duration"
                          value={bookingData.tour_duration}
                          onChange={handleInputChange}
                          min="1"
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <GlobeAltIcon className="inline w-4 h-4 mr-1" />
                          Language Preference
                        </label>
                        <select
                          name="language_preference"
                          value={bookingData.language_preference}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="English">English</option>
                          <option value="Spanish">Spanish</option>
                          <option value="French">French</option>
                          <option value="German">German</option>
                          <option value="Chinese">Chinese</option>
                          <option value="Japanese">Japanese</option>
                        </select>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <MapPinIcon className="inline w-4 h-4 mr-1" />
                        Pickup Location
                      </label>
                      <textarea
                        name="pickup_location"
                        value={bookingData.pickup_location}
                        onChange={handleInputChange}
                        rows="2"
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                        placeholder="Enter pickup location"
                      />
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        name="transportation_included"
                        checked={bookingData.transportation_included}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                      />
                      <label className="ml-2 block text-sm text-gray-700">
                        Include Transportation
                      </label>
                    </div>
                  </>
                )}

                {/* Contact Information */}
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="contact_name"
                        value={bookingData.contact_name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <PhoneIcon className="inline w-4 h-4 mr-1" />
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="contact_phone"
                        value={bookingData.contact_phone}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <EnvelopeIcon className="inline w-4 h-4 mr-1" />
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="contact_email"
                      value={bookingData.contact_email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                {/* Special Requests */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    name="special_requests"
                    value={bookingData.special_requests}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                    placeholder="Any special requirements or requests..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Review & Confirm */}
          {currentStep === 3 && (
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Review & Confirm</h2>
              
              <div className="space-y-6">
                {/* Booking Summary */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Provider</span>
                      <span className="font-medium text-gray-900">{provider?.business_name || provider?.name}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-gray-600">Service</span>
                      <span className="font-medium text-gray-900">
                        {selectedService?.name || selectedOffer?.name}
                      </span>
                    </div>
                    
                    {providerType === 'hotel_manager' ? (
                      <>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Check-in</span>
                          <span className="font-medium text-gray-900">{bookingData.check_in_date}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Check-out</span>
                          <span className="font-medium text-gray-900">{bookingData.check_out_date}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Nights</span>
                          <span className="font-medium text-gray-900">{calculateNights()}</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Date</span>
                          <span className="font-medium text-gray-900">{bookingData.service_date}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Time</span>
                          <span className="font-medium text-gray-900">{bookingData.service_time}</span>
                        </div>
                      </>
                    )}
                    
                    {providerType === 'food_provider' && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Quantity</span>
                        <span className="font-medium text-gray-900">{bookingData.quantity}</span>
                      </div>
                    )}
                    
                    {providerType === 'event_manager' && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Guests</span>
                        <span className="font-medium text-gray-900">{bookingData.number_of_guests}</span>
                      </div>
                    )}
                    
                    {providerType === 'hotel_manager' && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Rooms</span>
                        <span className="font-medium text-gray-900">{bookingData.number_of_rooms}</span>
                      </div>
                    )}
                    
                    {providerType === 'tour_guide' && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tourists</span>
                        <span className="font-medium text-gray-900">{bookingData.number_of_tourists}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="border-t mt-4 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-gray-900">Total Amount</span>
                      <span className="text-2xl font-bold text-orange-600">
                        ${bookingData.total_amount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Contact Details */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="font-medium text-gray-900">{bookingData.contact_name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium text-gray-900">{bookingData.contact_email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-medium text-gray-900">{bookingData.contact_phone}</p>
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h3>
                  <div className="space-y-3">
                    {['cash', 'card', 'online'].map((method) => (
                      <label key={method} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-white">
                        <input
                          type="radio"
                          name="payment_method"
                          value={method}
                          checked={bookingData.payment_method === method}
                          onChange={handleInputChange}
                          className="h-4 w-4 text-orange-600 focus:ring-orange-500"
                        />
                        <span className="ml-3 font-medium capitalize">{method} Payment</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Promo Code */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Promo Code (Optional)
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      name="promo_code"
                      value={bookingData.promo_code}
                      onChange={handleInputChange}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                      placeholder="Enter promo code"
                    />
                    <button
                      onClick={calculateTotalAmount}
                      className="px-6 py-2 border border-orange-500 text-orange-500 rounded-xl hover:bg-orange-50"
                    >
                      Apply
                    </button>
                  </div>
                </div>

                {/* Terms & Conditions */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                  <div className="flex items-start">
                    <InformationCircleIcon className="w-5 h-5 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" />
                    <div className="text-sm text-yellow-800">
                      <p className="font-semibold mb-1">Important Information</p>
                      <ul className="list-disc list-inside space-y-1">
                        <li>Your booking will be sent to the provider for confirmation</li>
                        <li>You will receive a notification once the provider responds</li>
                        <li>Payment will be processed after provider confirmation</li>
                        <li>Cancellation policy applies as per provider terms</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <button
              onClick={handlePreviousStep}
              disabled={currentStep === 1}
              className={`px-6 py-3 rounded-xl font-semibold flex items-center gap-2 ${
                currentStep === 1
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <ArrowLeftIcon className="w-5 h-5" />
              Previous
            </button>
            
            {currentStep < 3 ? (
              <button
                onClick={handleNextStep}
                className="px-6 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 font-semibold flex items-center gap-2"
              >
                Next
                <ArrowRightIcon className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleSubmitBooking}
                disabled={loading}
                className="px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:from-orange-600 hover:to-red-600 font-bold flex items-center gap-2 shadow-lg disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircleIcon className="w-5 h-5" />
                    Confirm Booking
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UniversalBookingPage;