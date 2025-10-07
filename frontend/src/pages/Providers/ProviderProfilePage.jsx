import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  MapPinIcon,
  StarIcon,
  PhoneIcon,
  EnvelopeIcon,
  CalendarIcon,
  CheckBadgeIcon,
  ShoppingCartIcon,
  XMarkIcon,
  ArrowLeftIcon,
  HeartIcon,
  ShareIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import { searchAPI, foodBookingAPI, eventBookingAPI, hotelBookingAPI, tourGuideBookingAPI } from '../../services/api';
import { getProviderImage, getProviderCoverImage, getCategoryGradient, getCategoryEmoji } from '../../utils/imageHelpers';

const ProviderProfilePage = () => {
  const { providerId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [coverImage, setCoverImage] = useState(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [bookingForm, setBookingForm] = useState({
    quantity: 1,
    service_date: '',
    service_time: '',
    special_requests: '',
    delivery_address: '',
    contact_phone: '',
    guest_count: 1,
    check_in_date: '',
    check_out_date: ''
  });

  useEffect(() => {
    fetchProviderProfile();
  }, [providerId]);

  const fetchProviderProfile = async () => {
    try {
      setLoading(true);
      console.log('Fetching provider profile for ID:', providerId);

      const response = await searchAPI.getProviderProfile(providerId);
      console.log('Provider profile response:', response);

      if (response.success) {
        setProvider(response.data.provider);
        setServices(response.data.services || []);

        // Set cover image - use gallery image if available, otherwise generate one
        const galleryImages = response.data.provider?.roles?.[response.data.provider.primary_role]?.gallery;
        if (galleryImages && galleryImages.length > 0) {
          setCoverImage(galleryImages[0]);
        } else {
          // Generate a high-quality cover image based on provider type
          const coverImageUrl = getProviderCoverImage(
            response.data.provider.primary_role || response.data.provider.role,
            response.data.provider.name,
            1920, // width
            1080  // height
          );
          setCoverImage(coverImageUrl);
        }
        setImageLoading(false);
      } else {
        console.error('Failed to load provider:', response.message);
        alert(`Failed to load provider details: ${response.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error fetching provider profile:', error);
      alert(`Failed to load provider details: ${error.message || 'Unable to connect to server'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleBookService = (service) => {
    if (!user) {
      alert('Please sign in to book services');
      navigate('/signin');
      return;
    }

    // Check user role (handle both role and primary_role)
    const userRole = user.primary_role || user.role;
    console.log('User role:', userRole, 'User object:', user);

    if (userRole !== 'tourist') {
      alert('Only tourists can book services. Your role is: ' + userRole);
      return;
    }

    console.log('Opening booking modal for service:', service);
    setSelectedService(service);

    // Initialize form with default values
    // Set dates to be in the future - tomorrow and day after tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2); // Set to day after tomorrow
    const dayAfterStr = dayAfter.toISOString().split('T')[0];

    setBookingForm({
      quantity: 1,
      service_date: tomorrowStr,
      service_time: '12:00',
      special_requests: '',
      delivery_address: '',
      contact_phone: user.contact_number || user.phone || user.phone_number || '',
      guest_count: 1,
      check_in_date: tomorrowStr,
      check_out_date: dayAfterStr
    });
    setShowBookingModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setBookingForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // const handleSubmitBooking = async (e) => {
  //   e.preventDefault();

  //   try {
  //     setBookingLoading(true);

  //     if (!user) {
  //       alert('Please sign in to continue');
  //       navigate('/signin');
  //       return;
  //     }

  //     if (!provider) {
  //       alert('Provider information not loaded. Please refresh the page.');
  //       return;
  //     }

  //     if (!selectedService) {
  //       alert('No service selected. Please try again.');
  //       return;
  //     }

  //     let response;

  //     // Get the provider role (handle both primary_role and role fields)
  //     const providerRole = provider.primary_role || provider.role;

  //     console.log('Provider role:', providerRole);
  //     console.log('Provider:', provider);
  //     console.log('Selected service:', selectedService);
  //     console.log('User:', user);

  //     switch (providerRole) {
  //       case 'tour_guide':
  //         // // Validate required fields
  //         // if (!bookingForm.service_date) {
  //         //   alert('Please select a tour date');
  //         //   return;
  //         // }
  //         // if (!bookingForm.contact_phone) {
  //         //   alert('Please provide a contact phone number');
  //         //   return;
  //         // }

  //         // Book a TRIP PACKAGE (not the tour guide)
  //         response = await tourGuideBookingAPI.createBooking({
  //           tour_guide_id: providerId,
  //           trip_package_id: selectedService.id, // Booking the package, not the guide
  //           destination: selectedService.destinations || selectedService.name,
  //           tour_date: bookingForm.service_date,
  //           start_date: bookingForm.service_date,
  //           end_date: bookingForm.check_out_date || new Date(new Date(bookingForm.service_date).getTime() + 86400000).toISOString().split('T')[0],
  //           number_of_people: bookingForm.guest_count || 1,
  //           contact_name: user.name,
  //           contact_email: user.email,
  //           contact_phone: bookingForm.contact_phone,
  //           special_requests: bookingForm.special_requests || '',
  //           total_amount: selectedService.price * (bookingForm.guest_count || 1)
  //         });
  //         console.log('Tour guide booking response:', response);
  //         break;
  //       case 'food_provider':
  //         // Validate required fields
  //         if (!bookingForm.delivery_address || bookingForm.delivery_address.trim() === '') {
  //           alert('Please enter a delivery address');
  //           return;
  //         }
  //         if (!bookingForm.service_date) {
  //           alert('Please select a delivery date');
  //           return;
  //         }
  //         if (!bookingForm.contact_phone) {
  //           alert('Please provide a contact phone number');
  //           return;
  //         }

  //         // Check if booking a package or menu item
  //         const isPackage = selectedService.service_type === 'food_package' || selectedService.item_type === 'package';

  //         if (isPackage) {
  //           // Book FOOD PACKAGE
  //           response = await foodBookingAPI.createPackageBooking({
  //             package_id: selectedService.id,
  //             booking_date: bookingForm.service_date,
  //             delivery_time: bookingForm.service_time || '12:00',
  //             service_type: 'delivery',
  //             delivery_address: bookingForm.delivery_address,
  //             contact_name: user.name,
  //             contact_email: user.email,
  //             contact_phone: bookingForm.contact_phone,
  //             special_requests: bookingForm.special_requests || '',
  //             dietary_restrictions: [],
  //             allergies: []
  //           });
  //         } else {
  //           // Book MENU ITEM
  //           response = await foodBookingAPI.createFoodBooking({
  //             food_provider_id: providerId,
  //             items: [{
  //               menu_item_id: selectedService.id,
  //               quantity: bookingForm.quantity || 1
  //             }],
  //             delivery_address: bookingForm.delivery_address,
  //             delivery_date: bookingForm.service_date,
  //             delivery_time: bookingForm.service_time || '12:00',
  //             contact_name: user.name,
  //             contact_email: user.email,
  //             contact_phone: bookingForm.contact_phone,
  //             special_requests: bookingForm.special_requests || ''
  //           });
  //         }
  //         break;
  //       case 'event_manager':
  //         // Validate required fields
  //         if (!bookingForm.contact_phone) {
  //           alert('Please provide a contact phone number');
  //           return;
  //         }

  //         // Book EVENT TICKETS (not the event manager)
  //         response = await eventBookingAPI.createBooking({
  //           event_id: selectedService.id, // Booking the event ticket
  //           number_of_tickets: bookingForm.quantity || 1,
  //           contact_name: user.name,
  //           contact_email: user.email,
  //           contact_phone: bookingForm.contact_phone,
  //           special_requests: bookingForm.special_requests || ''
  //         });
  //         break;
  //       case 'hotel_manager':
  //         // Validate required fields
  //         if (!bookingForm.check_in_date) {
  //           alert('Please select a check-in date');
  //           return;
  //         }
  //         if (!bookingForm.check_out_date) {
  //           alert('Please select a check-out date');
  //           return;
  //         }
  //         if (new Date(bookingForm.check_out_date) <= new Date(bookingForm.check_in_date)) {
  //           alert('Check-out date must be after check-in date');
  //           return;
  //         }
  //         if (!bookingForm.contact_phone) {
  //           alert('Please provide a contact phone number');
  //           return;
  //         }

  //         // Book HOTEL ROOMS (not the hotel manager)
  //         response = await hotelBookingAPI.createBooking({
  //           hotel_manager_id: providerId,
  //           booking_type: 'room', // Required field: specify this is a room booking
  //           rooms: [{
  //             room_id: selectedService.id, // Booking the room
  //             number_of_rooms: bookingForm.quantity || 1
  //           }],
  //           check_in_date: bookingForm.check_in_date,
  //           check_out_date: bookingForm.check_out_date,
  //           number_of_guests: bookingForm.guest_count || 1,
  //           primary_guest: {
  //             name: user.name,
  //             email: user.email,
  //             phone: bookingForm.contact_phone
  //           },
  //           special_requests: bookingForm.special_requests || ''
  //         });
  //         break;
  //       default:
  //         throw new Error(`Unsupported provider type: ${providerRole}. Please contact support.`);
  //     }

  //     if (response.success) {
  //       alert('Booking request submitted successfully! Check your dashboard for details.');
  //       setShowBookingModal(false);
  //       navigate('/tourist/dashboard');
  //     } else {
  //       throw new Error(response.message || 'Booking failed');
  //     }
  //   } catch (error) {
  //     console.error('Booking error:', error);
  //     alert(error.message || 'Failed to create booking. Please try again.');
  //   } finally {
  //     setBookingLoading(false);
  //   }
  // };


  //   const handleSubmitBooking = async (e) => {
  //   e.preventDefault();
  //   setBookingLoading(true);

  //   try {
  //     // Check for required fields based on provider type
  //     if (provider.primary_role === 'hotel_manager' && (!bookingForm.check_in_date || !bookingForm.check_out_date)) {
  //       toast.error('Please select check-in and check-out dates');
  //       setBookingLoading(false);
  //       return;
  //     } else if (provider.primary_role === 'food_provider' && (!bookingForm.service_date || !bookingForm.service_time)) {
  //       toast.error('Please select delivery date and time');
  //       setBookingLoading(false);
  //       return;
  //     } else if (provider.primary_role === 'tour_guide' && !bookingForm.service_date) {
  //       toast.error('Please select tour date');
  //       setBookingLoading(false);
  //       return;
  //     }

  //     // Common booking data
  //     const bookingData = {
  //       provider_id: provider._id,
  //       service_id: selectedService._id || selectedService.id,
  //       service_type: selectedService.service_type,
  //       special_requests: bookingForm.special_requests,
  //       contact_phone: bookingForm.contact_phone,
  //       quantity: parseInt(bookingForm.quantity) || 1
  //     };

  //     // Add additional fields based on provider type
  //     if (provider.primary_role === 'hotel_manager') {
  //       bookingData.check_in_date = bookingForm.check_in_date;
  //       bookingData.check_out_date = bookingForm.check_out_date;
  //       bookingData.guest_count = parseInt(bookingForm.guest_count);
  //     } else if (provider.primary_role === 'food_provider') {
  //       bookingData.service_date = bookingForm.service_date;
  //       bookingData.service_time = bookingForm.service_time;
  //       bookingData.delivery_address = bookingForm.delivery_address;
  //     } else if (provider.primary_role === 'tour_guide') {
  //       // For tour guide, use correct field mapping
  //       bookingData.tour_date = bookingForm.service_date;
  //       bookingData.end_date = bookingForm.check_out_date;
  //       bookingData.number_of_travelers = parseInt(bookingForm.guest_count);
  //       bookingData.tour_package_id = selectedService._id; // Make sure you're sending the right ID
  //     } else if (provider.primary_role === 'event_manager') {
  //       bookingData.number_of_tickets = parseInt(bookingForm.quantity);
  //       // Include event date if available
  //       if (selectedService.event_date) {
  //         bookingData.event_date = selectedService.event_date;
  //       }
  //     }

  //     // Use the appropriate booking API based on provider type
  //     let response;
  //     if (provider.primary_role === 'hotel_manager') {
  //       response = await api.hotelBooking.createBooking(bookingData);
  //     } else if (provider.primary_role === 'food_provider') {
  //       response = await api.foodBooking.createBooking(bookingData);
  //     } else if (provider.primary_role === 'tour_guide') {
  //       response = await api.tourGuideBooking.createBooking(bookingData);
  //     } else if (provider.primary_role === 'event_manager') {
  //       response = await api.eventBooking.createBooking(bookingData);
  //     } else {
  //       // Fallback to generic provider booking
  //       response = await api.providerBooking.createBooking(bookingData);
  //     }

  //     if (response.success) {
  //       toast.success('Booking submitted successfully!');
  //       setShowBookingModal(false);
  //       navigate('/tourist/bookings'); // Redirect to bookings page
  //     } else {
  //       toast.error(response.message || 'Failed to create booking');
  //     }
  //   } catch (error) {
  //     console.error('Booking error:', error);
  //     toast.error(error.message || 'Error creating booking');
  //   } finally {
  //     setBookingLoading(false);
  //   }
  // };




  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    setBookingLoading(true);

    try {
      // Basic validation
      if (!provider || !selectedService) {
        toast.error('Missing provider or service information');
        return;
      }

      // Get the provider role (handle both primary_role and role fields)
      const providerRole = provider.primary_role || provider.role;

      console.log('Provider role detected:', providerRole);
      console.log('Selected service:', selectedService);

      // Check for required fields based on provider type
      if (providerRole === 'hotel_manager' && (!bookingForm.check_in_date || !bookingForm.check_out_date)) {
        toast.error('Please select check-in and check-out dates');
        setBookingLoading(false);
        return;
      } else if (providerRole === 'food_provider' && (!bookingForm.service_date || !bookingForm.service_time)) {
        toast.error('Please select delivery date and time');
        setBookingLoading(false);
        return;
      } else if (providerRole === 'tour_guide' && !bookingForm.service_date) {
        toast.error('Please select tour date');
        setBookingLoading(false);
        return;
      }

      // Use specific data structures for each provider type
      let response;

      if (providerRole === 'tour_guide') {
        // Ensure destination field is properly set
        const destination = selectedService.destination ||
          selectedService.destinations ||
          selectedService.location ||
          selectedService.name ||
          "Tour destination";

        // Generate a booking number
        const bookingNumber = `TG-${Date.now().toString().slice(-6)}`;

        // Ensure dates are properly formatted and in the future
        const currentDate = new Date();
        const tourDate = new Date(bookingForm.service_date);

        // Validate the date is in the future
        if (tourDate <= currentDate) {
          toast.error('Tour date must be in the future');
          setBookingLoading(false);
          return;
        }

        // Format dates properly for the API
        const formattedTourDate = tourDate.toISOString().split('T')[0];
        const endDate = new Date(bookingForm.check_out_date);
        const formattedEndDate = endDate.toISOString().split('T')[0];

        // Tour guide specific booking format
        const tourBookingData = {
          // Add booking_number field to satisfy validation
          booking_number: bookingNumber,

          // Essential booking fields
          tour_guide_id: provider._id || provider.id,
          tourist_id: user?._id,
          destination: destination,

          // Use formatted dates that are guaranteed to be in the future
          tour_date: formattedTourDate,
          start_date: formattedTourDate,
          booking_date: new Date().toISOString().split('T')[0], // Today's date for booking_date
          end_date: formattedEndDate,

          number_of_people: parseInt(bookingForm.guest_count) || 1,
          contact_name: user?.name || '',
          contact_email: user?.email || '',
          contact_phone: bookingForm.contact_phone,
          special_requests: bookingForm.special_requests || '',

          // Including package details directly without nesting
          package_id: selectedService._id || selectedService.id,
          package_name: selectedService.name,
          description: selectedService.description || 'Tour package booking',
          price_per_person: selectedService.price || 0,
          total_amount: selectedService.price * (parseInt(bookingForm.guest_count) || 1),

          // Duration as direct fields
          duration_days: selectedService.duration?.days || 1,
          duration_nights: selectedService.duration?.nights || 0,

          // Required fields
          min_group_size: 1,
          max_group_size: 20,
          status: 'pending'
        };

        console.log('Submitting tour guide booking data with booking number:', tourBookingData);

        try {
          console.log('Calling API endpoint: /api/v1/tours/bookings');

          // Use the direct API function for tour bookings
          response = await tourGuideBookingAPI.createBooking(tourBookingData);
          console.log('Tour booking response:', response);
        } catch (tourError) {
          console.error('Tour booking specific error:', tourError);

          // Enhanced error message with debugging info
          const errorMessage = tourError.message || 'Failed to book tour package';
          console.error('API Error Details:', {
            message: errorMessage,
            bookingData: tourBookingData,
            endpoint: '/api/v1/tours/bookings'
          });

          throw new Error(errorMessage);
        }
      } else if (providerRole === 'hotel_manager') {
        // Hotel booking specific format
        const hotelBookingData = {
          hotel_manager_id: providerId,
          booking_type: 'room',
          rooms: [{
            room_id: selectedService._id || selectedService.id,
            number_of_rooms: parseInt(bookingForm.quantity) || 1
          }],
          check_in_date: bookingForm.check_in_date,
          check_out_date: bookingForm.check_out_date,
          number_of_guests: parseInt(bookingForm.guest_count) || 1,
          primary_guest: {
            name: user?.name || '',
            email: user?.email || '',
            phone: bookingForm.contact_phone
          },
          special_requests: bookingForm.special_requests || ''
        };

        response = await hotelBookingAPI.createBooking(hotelBookingData);
      } else if (providerRole === 'food_provider') {
        // Food booking specific format
        const isPackage = selectedService.service_type === 'food_package' || selectedService.item_type === 'package';

        if (isPackage) {
          response = await foodBookingAPI.createPackageBooking({
            package_id: selectedService._id || selectedService.id,
            booking_date: bookingForm.service_date,
            delivery_time: bookingForm.service_time || '12:00',
            service_type: 'delivery',
            delivery_address: bookingForm.delivery_address,
            contact_name: user?.name || '',
            contact_email: user?.email || '',
            contact_phone: bookingForm.contact_phone,
            special_requests: bookingForm.special_requests || '',
            dietary_restrictions: [],
            allergies: []
          });
        } else {
          response = await foodBookingAPI.createFoodBooking({
            food_provider_id: providerId,
            items: [{
              menu_item_id: selectedService._id || selectedService.id,
              quantity: parseInt(bookingForm.quantity) || 1
            }],
            delivery_address: bookingForm.delivery_address,
            delivery_date: bookingForm.service_date,
            delivery_time: bookingForm.service_time || '12:00',
            contact_name: user?.name || '',
            contact_email: user?.email || '',
            contact_phone: bookingForm.contact_phone,
            special_requests: bookingForm.special_requests || ''
          });
        }
      } else if (providerRole === 'event_manager') {
        // Event booking specific format
        response = await eventBookingAPI.createBooking({
          event_id: selectedService._id || selectedService.id,
          number_of_tickets: parseInt(bookingForm.quantity) || 1,
          contact_name: user?.name || '',
          contact_email: user?.email || '',
          contact_phone: bookingForm.contact_phone,
          special_requests: bookingForm.special_requests || ''
        });
      } else {
        // Log the unhandled provider type for debugging
        console.error('Unhandled provider type:', providerRole);
        toast.error(`Unsupported provider type: ${providerRole}`);
        setBookingLoading(false);
        return;
      }

      if (response.success) {
        toast.success('Booking submitted successfully!');
        setShowBookingModal(false);
        navigate('/tourist/bookings'); // Redirect to bookings page
      } else {
        toast.error(response.message || 'Failed to create booking');
      }
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.message || 'Error creating booking');
    } finally {
      setBookingLoading(false);
    }
  };


  const getServiceIcon = (type) => {
    const icons = {
      food: '🍔',
      food_menu: '🍽️',
      food_package: '📦',
      event: '🎉',
      hotel: '🏨',
      tour: '🗺️'
    };
    return icons[type] || '📦';
  };

  const getServiceBadgeColor = (type) => {
    const colors = {
      food: 'bg-orange-100 text-orange-700',
      food_menu: 'bg-orange-100 text-orange-700',
      food_package: 'bg-green-100 text-green-700',
      event: 'bg-purple-100 text-purple-700',
      hotel: 'bg-blue-100 text-blue-700',
      tour: 'bg-green-100 text-green-700'
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  const getRoleLabel = (role) => {
    const labels = {
      food_provider: 'Food Provider',
      tour_guide: 'Tour Guide',
      event_manager: 'Event Manager',
      hotel_manager: 'Hotel Manager'
    };
    return labels[role] || role;
  };

  const handleFavorite = () => {
    if (!user) {
      toast.error('Please login to add to favorites');
      navigate('/signin');
      return;
    }
    setIsFavorited(!isFavorited);
    toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${provider.name} - ${getRoleLabel(provider.role || provider.primary_role)}`,
          text: `Check out ${provider.name} on Tourvana!`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  const handleImageError = () => {
    // Fallback to high-quality generated image if cover image fails to load
    const fallbackImage = getProviderCoverImage(
      provider?.role || provider?.primary_role,
      provider?.name,
      1920,
      1080
    );
    setCoverImage(fallbackImage);
    setImageLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Provider not found</h2>
          <button
            onClick={() => navigate('/')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Cover Page Hero Section */}
      <div className="relative h-[70vh] min-h-[250px] overflow-hidden">
        {/* Cover Image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000 ease-in-out"
          style={{
            backgroundImage: coverImage ? `url(${coverImage})` : `url(${getProviderCoverImage(provider?.role || provider?.primary_role, provider?.name, 1920, 1080)})`,
            backgroundAttachment: 'fixed'
          }}
        >
          {/* Hidden image for loading detection */}
          {coverImage && (
            <img
              src={coverImage}
              alt="Cover"
              className="hidden"
              onLoad={() => setImageLoading(false)}
              onError={handleImageError}
            />
          )}

          {/* Loading State */}
          {imageLoading && (
            <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center">
              <div className="text-center text-white">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
                <p className="text-lg font-semibold">Loading cover image...</p>
              </div>
            </div>
          )}

          {/* Animated Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 via-transparent to-pink-500/20"></div>

          {/* Subtle Pattern Overlay */}
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
        </div>

        {/* Navigation Header */}
        <div className="relative z-10 bg-black/20 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center text-white hover:text-gray-200 transition-colors bg-black/30 backdrop-blur-sm px-4 py-2 rounded-lg"
              >
                <ArrowLeftIcon className="w-5 h-5 mr-2" />
                Back
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleShare}
                  className="p-2 text-white hover:text-gray-200 transition-colors bg-black/30 backdrop-blur-sm rounded-lg"
                >
                  <ShareIcon className="w-5 h-5" />
                </button>
                <button
                  onClick={handleFavorite}
                  className="p-2 text-white hover:text-gray-200 transition-colors bg-black/30 backdrop-blur-sm rounded-lg"
                >
                  {isFavorited ? (
                    <HeartSolidIcon className="w-5 h-5 text-red-500" />
                  ) : (
                    <HeartIcon className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Provider Info Overlay */}
        <div className="relative z-10 h-full flex items-end">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-12">
            <div className="flex flex-col lg:flex-row items-start lg:items-end gap-8">
              {/* Profile Picture */}
              <div className="flex-shrink-0">
                {provider.profile_picture ? (
                  <img
                    src={provider.profile_picture}
                    alt={provider.name}
                    className="w-32 h-32 lg:w-40 lg:h-40 rounded-full object-cover border-4 border-white shadow-2xl"
                  />
                ) : (
                  <div className="w-32 h-32 lg:w-40 lg:h-40 rounded-full bg-white flex items-center justify-center border-4 border-white shadow-2xl">
                    <span className="text-4xl lg:text-5xl text-orange-600 font-bold">
                      {provider.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              {/* Provider Details */}
              <div className="flex-1 text-white">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <h1 className="text-4xl lg:text-5xl font-bold">
                        {provider.business_name || provider.hotel_name || provider.organization_name || provider.name}
                      </h1>
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold bg-white/20 backdrop-blur-sm border border-white/30 ${getCategoryGradient(provider.role || provider.primary_role)}`}>
                        {getCategoryEmoji(provider.role || provider.primary_role)} {getRoleLabel(provider.role || provider.primary_role)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 text-sm lg:text-base mb-6">
                      <div className="flex items-center">
                        <StarIcon className="w-5 h-5 mr-2 fill-yellow-400" />
                        <span className="font-semibold">{provider.rating?.toFixed(1) || '4.5'}</span>
                        <span className="ml-1 opacity-80">Rating</span>
                      </div>

                      {provider.email && (
                        <div className="flex items-center">
                          <EnvelopeIcon className="w-5 h-5 mr-2" />
                          <span>{provider.email}</span>
                        </div>
                      )}

                      {provider.phone && (
                        <div className="flex items-center">
                          <PhoneIcon className="w-5 h-5 mr-2" />
                          <span>{provider.phone}</span>
                        </div>
                      )}

                      {(provider.location || provider.delivery_areas) && (
                        <div className="flex items-center">
                          <MapPinIcon className="w-5 h-5 mr-2" />
                          <span>{provider.location || provider.delivery_areas?.join(', ') || 'Location N/A'}</span>
                        </div>
                      )}

                      {provider.member_since && (
                        <div className="flex items-center">
                          <CalendarIcon className="w-5 h-5 mr-2" />
                          <span>Member since {new Date(provider.member_since).getFullYear()}</span>
                        </div>
                      )}
                    </div>

                    {/* Verification Badge */}
                    {provider.is_verified && (
                      <div className="flex items-center gap-2 mb-4">
                        <CheckBadgeIcon className="w-5 h-5 text-green-400" />
                        <span className="text-green-400 font-semibold">Verified Provider</span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => document.getElementById('services-section').scrollIntoView({ behavior: 'smooth' })}
                      className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
                    >
                      View Services
                    </button>
                    <button
                      onClick={() => document.getElementById('about-section').scrollIntoView({ behavior: 'smooth' })}
                      className="bg-white/20 hover:bg-white/30 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 backdrop-blur-sm border border-white/30"
                    >
                      Learn More
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Provider Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* About Section */}
        {(provider.description || provider.bio) && (
          <div id="about-section" className="bg-white rounded-xl shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">About</h2>
            <p className="text-gray-700 leading-relaxed">
              {provider.description || provider.bio}
            </p>
          </div>
        )}

        {/* Additional Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {provider.cuisine_type && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Cuisine Type</h3>
              <p className="text-gray-700 capitalize">{provider.cuisine_type}</p>
            </div>
          )}

          {provider.experience_years && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Experience</h3>
              <p className="text-gray-700">{provider.experience_years} years</p>
            </div>
          )}

          {provider.languages && provider.languages.length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Languages</h3>
              <p className="text-gray-700">{provider.languages.join(', ')}</p>
            </div>
          )}

          {provider.specializations && provider.specializations.length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Specializations</h3>
              <p className="text-gray-700">{provider.specializations.join(', ')}</p>
            </div>
          )}

          {provider.total_rooms && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Rooms</h3>
              <p className="text-gray-700">{provider.total_rooms}</p>
            </div>
          )}

          {provider.hourly_rate && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Hourly Rate</h3>
              <p className="text-gray-700 text-2xl font-bold text-orange-600">${provider.hourly_rate}</p>
            </div>
          )}
        </div>

        {/* Services */}
        <div id="services-section" className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <PhotoIcon className="w-6 h-6 text-orange-500" />
              <h2 className="text-2xl font-bold text-gray-900">Services & Offerings</h2>
            </div>
            <span className="text-gray-600">{services.length} items</span>
          </div>

          {services.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No services available at the moment</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="group border rounded-lg overflow-hidden hover:shadow-lg transition-all duration-200 hover:-translate-y-1"
                >
                  <div className="h-40 bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center">
                    <span className="text-5xl">{getServiceIcon(service.service_type)}</span>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${getServiceBadgeColor(service.service_type)}`}>
                        {service.service_type === 'food_menu' ? 'Menu Item' :
                          service.service_type === 'food_package' ? 'Package' :
                            service.service_type.charAt(0).toUpperCase() + service.service_type.slice(1)}
                      </span>
                      {service.items_count > 0 && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                          {service.items_count} items
                        </span>
                      )}
                    </div>

                    <h3 className="font-semibold text-lg text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">
                      {service.name}
                    </h3>

                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {service.description}
                    </p>

                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className="text-xl font-bold text-orange-600">
                          ${service.price?.toFixed(2) || '0.00'}
                        </span>
                        {service.serves && (
                          <span className="text-xs text-gray-500 ml-2">
                            Serves {service.serves}
                          </span>
                        )}
                      </div>
                      {service.availability !== undefined && (
                        <span className={`text-xs px-2 py-1 rounded-full ${service.availability ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {service.availability ? 'Available' : 'Unavailable'}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleBookService(service)}
                      disabled={service.availability === false}
                      className={`w-full px-4 py-2 rounded-lg font-semibold transition-colors ${service.availability === false
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-orange-500 text-white hover:bg-orange-600'
                        }`}
                    >
                      {service.availability === false ? 'Unavailable' : 'Book Now'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Booking Modal with Form Fields */}
      {showBookingModal && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">Book: {selectedService.name}</h2>

            <form onSubmit={handleSubmitBooking} className="space-y-4">
              {/* Service Info */}
              <div className="bg-orange-50 p-4 rounded-lg mb-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-gray-600 mb-1">
                      {selectedService.service_type === 'food_package' ? '📦 Food Package' :
                        selectedService.service_type === 'food_menu' ? '🍽️ Menu Item' :
                          selectedService.service_type === 'tour' ? '🗺️ Tour Package' :
                            selectedService.service_type === 'hotel' ? '🏨 Hotel Room' :
                              selectedService.service_type === 'event' ? '🎟️ Event Ticket' : 'Service'}
                    </p>
                    <p className="font-semibold">{provider.business_name || provider.hotel_name || provider.organization_name || provider.name}</p>
                    {selectedService.items_count > 0 && (
                      <p className="text-xs text-blue-600 mt-1">Includes {selectedService.items_count} items</p>
                    )}
                    {selectedService.serves && (
                      <p className="text-xs text-green-600 mt-1">Serves {selectedService.serves} people</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-orange-600">${selectedService.price?.toFixed(2)}</p>
                    {selectedService.service_type === 'food_package' && (
                      <p className="text-xs text-gray-500">Total package price</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Contact Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Phone *
                </label>
                <input
                  type="tel"
                  name="contact_phone"
                  value={bookingForm.contact_phone}
                  onChange={handleFormChange}
                  required
                  placeholder="+1234567890"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Hotel-specific fields */}
              {provider.primary_role === 'hotel_manager' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Check-in Date *</label>
                      <input type="date" name="check_in_date" value={bookingForm.check_in_date} onChange={handleFormChange} required min={new Date(Date.now() + 86400000).toISOString().split('T')[0]} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Check-out Date *</label>
                      <input type="date" name="check_out_date" value={bookingForm.check_out_date} onChange={handleFormChange} required min={bookingForm.check_in_date} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Number of Guests *</label>
                    <input type="number" name="guest_count" min="1" value={bookingForm.guest_count} onChange={handleFormChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Number of Rooms *</label>
                    <input type="number" name="quantity" min="1" value={bookingForm.quantity} onChange={handleFormChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                  </div>
                </>
              )}

              {/* Food provider fields */}
              {provider.primary_role === 'food_provider' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Address *</label>
                    <textarea name="delivery_address" value={bookingForm.delivery_address} onChange={handleFormChange} required rows="2" placeholder="Enter your full delivery address (street, city, postal code)" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Date *</label>
                      <input type="date" name="service_date" value={bookingForm.service_date} onChange={handleFormChange} required min={new Date(Date.now() + 86400000).toISOString().split('T')[0]} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Time *</label>
                      <input type="time" name="service_time" value={bookingForm.service_time} onChange={handleFormChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                    </div>
                  </div>
                  {/* Only show quantity for menu items, packages have fixed quantities */}
                  {selectedService.service_type !== 'food_package' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantity *</label>
                      <input type="number" name="quantity" min="1" value={bookingForm.quantity} onChange={handleFormChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                    </div>
                  )}
                  {selectedService.service_type === 'food_package' && (
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <strong>Note:</strong> This package includes {selectedService.items_count} pre-selected items
                        {selectedService.serves && ` and serves ${selectedService.serves} people`}.
                      </p>
                    </div>
                  )}
                </>
              )}

              {/* Tour guide fields */}
              {provider.primary_role === 'tour_guide' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tour Start Date *</label>
                      <input type="date" name="service_date" value={bookingForm.service_date} onChange={handleFormChange} required min={new Date(Date.now() + 86400000).toISOString().split('T')[0]} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tour End Date *</label>
                      <input type="date" name="check_out_date" value={bookingForm.check_out_date} onChange={handleFormChange} required min={bookingForm.service_date} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Number of Travelers *</label>
                    <input type="number" name="guest_count" min="1" value={bookingForm.guest_count} onChange={handleFormChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                  </div>
                </>
              )}

              {/* Event fields */}
              {provider.primary_role === 'event_manager' && (
                <>
                  {selectedService.event_date && (
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-gray-700">Event Date</p>
                      <p className="text-lg font-semibold">{new Date(selectedService.event_date).toLocaleDateString()}</p>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Number of Tickets *</label>
                    <input type="number" name="quantity" min="1" value={bookingForm.quantity} onChange={handleFormChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                  </div>
                </>
              )}

              {/* Special Requests */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests (Optional)</label>
                <textarea name="special_requests" value={bookingForm.special_requests} onChange={handleFormChange} rows="3" placeholder="Any special requirements..." className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              {/* Note */}
              <div className="bg-yellow-50 p-3 rounded-lg">
                <p className="text-xs text-gray-600">📝 This is a booking request. The provider will confirm shortly.</p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => { setShowBookingModal(false); setSelectedService(null); }} disabled={bookingLoading} className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed">
                  Cancel
                </button>
                <button type="submit" disabled={bookingLoading} className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed">
                  {bookingLoading ? 'Processing...' : 'Submit Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderProfilePage;


