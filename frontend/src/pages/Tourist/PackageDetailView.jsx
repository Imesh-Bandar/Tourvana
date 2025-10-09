import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import StartChatButton from '../../components/Chat/StartChatButton';
import {
  MapPinIcon,
  ClockIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  StarIcon,
  CheckCircleIcon,
  XCircleIcon,
  TruckIcon,
  HomeIcon,
  SparklesIcon,
  LanguageIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

const PackageDetailView = () => {
  const { type, id } = useParams(); // type: tour, food, hotel
  const navigate = useNavigate();
  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingData, setBookingData] = useState({
    start_date: '',
    end_date: '',
    number_of_people: 1,
    special_requests: ''
  });

  useEffect(() => {
    fetchPackageDetails();
  }, [type, id]);

  const fetchPackageDetails = async () => {
    try {
      setLoading(true);
      let response;

      switch (type) {
        case 'tour':
          response = await api.helpers.getTripPackage(id);
          break;
        case 'food':
          response = await api.foodPackage.getPackageById(id);
          break;
        case 'hotel':
          response = await api.helpers.getRoomPackage(id);
          break;
        default:
          throw new Error('Invalid package type');
      }

      if (response.success) {
        setPackageData(response.data.package);
      }
    } catch (error) {
      console.error('Error fetching package:', error);
      alert('Failed to load package details');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();

    try {
      let response;
      const bookingPayload = {
        ...bookingData,
        package_id: id,
        package_type: type
      };

      switch (type) {
        case 'tour':
          response = await api.tourGuideBooking.createBooking({
            ...bookingPayload,
            tour_guide_id: packageData.tour_guide_id._id,
            destination: packageData.destination,
            booking_type: 'package'
          });
          break;
        case 'food':
          response = await api.foodBooking.createBooking({
            ...bookingPayload,
            provider_id: packageData.provider_id,
            service_type: 'package'
          });
          break;
        case 'hotel':
          response = await api.hotelBooking.createBooking({
            ...bookingPayload,
            room_id: packageData.room_id,
            check_in_date: bookingData.start_date,
            check_out_date: bookingData.end_date,
            number_of_guests: bookingData.number_of_people
          });
          break;
      }

      if (response.success) {
        alert('Booking created successfully!');
        navigate('/tourist/bookings');
      }
    } catch (error) {
      alert('Booking failed: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!packageData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <XCircleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Package Not Found</h2>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section with Image */}
      <div className="relative h-96 bg-gray-900">
        {packageData.images && packageData.images[0] ? (
          <img
            src={packageData.images[0]}
            alt={packageData.package_name || packageData.name}
            className="w-full h-full object-cover opacity-75"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-orange-500 to-red-500 opacity-75"></div>
        )}
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-6">
            <button
              onClick={() => navigate(-1)}
              className="text-white mb-4 hover:underline"
            >
              ← Back
            </button>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              {packageData.package_name || packageData.name}
            </h1>
            <div className="flex flex-wrap gap-4 text-white">
              {packageData.location && (
                <div className="flex items-center gap-2">
                  <MapPinIcon className="w-5 h-5" />
                  <span>{packageData.location}</span>
                </div>
              )}
              {packageData.average_rating && (
                <div className="flex items-center gap-2">
                  <StarIcon className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span>{packageData.average_rating.toFixed(1)} ({packageData.total_reviews} reviews)</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About This Package</h2>
              <p className="text-gray-600 leading-relaxed">{packageData.description}</p>
            </div>

            {/* Tour Package Specific Details */}
            {type === 'tour' && (
              <>
                {/* Duration & Details */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Trip Details</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="flex items-start gap-3">
                      <ClockIcon className="w-6 h-6 text-orange-500 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-gray-500">Duration</p>
                        <p className="font-semibold">{packageData.duration?.days} Days</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <UserGroupIcon className="w-6 h-6 text-orange-500 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-gray-500">Group Size</p>
                        <p className="font-semibold">Max {packageData.max_group_size}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <LanguageIcon className="w-6 h-6 text-orange-500 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-gray-500">Languages</p>
                        <p className="font-semibold">{packageData.languages_offered?.join(', ')}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Inclusions */}
                {packageData.inclusions && packageData.inclusions.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">What's Included</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {packageData.inclusions.map((item, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <CheckCircleIcon className="w-5 h-5 text-green-500 flex-shrink-0" />
                          <span className="text-gray-700">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Itinerary */}
                {packageData.itinerary && packageData.itinerary.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Day-by-Day Itinerary</h3>
                    <div className="space-y-4">
                      {packageData.itinerary.map((day, index) => (
                        <div key={index} className="border-l-4 border-orange-500 pl-4">
                          <h4 className="font-bold text-gray-900">Day {day.day}: {day.title}</h4>
                          <p className="text-gray-600 text-sm mt-1">{day.description}</p>
                          {day.activities && (
                            <ul className="mt-2 text-sm text-gray-500">
                              {day.activities.map((activity, i) => (
                                <li key={i}>• {activity}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Food Package Specific Details */}
            {type === 'food' && (
              <>
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Package Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <UserGroupIcon className="w-6 h-6 text-orange-500" />
                      <div>
                        <p className="text-sm text-gray-500">Serves</p>
                        <p className="font-semibold">{packageData.serves} People</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <ClockIcon className="w-6 h-6 text-orange-500" />
                      <div>
                        <p className="text-sm text-gray-500">Prep Time</p>
                        <p className="font-semibold">{packageData.preparation_time} mins</p>
                      </div>
                    </div>
                  </div>
                </div>

                {packageData.items && (
                  <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">What's Included</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {packageData.items.map((item, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <CheckCircleIcon className="w-5 h-5 text-green-500" />
                          <span className="text-gray-700">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Hotel Package Specific Details */}
            {type === 'hotel' && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Package Amenities</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {packageData.amenities?.map((amenity, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <CheckCircleIcon className="w-5 h-5 text-green-500" />
                      <span className="text-gray-700">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tour Guide/Provider Info */}
            {packageData.tour_guide_id && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Your Tour Guide</h3>
                <div className="flex items-center gap-4">
                  <img
                    src={packageData.tour_guide_id.profile_picture || 'https://via.placeholder.com/80'}
                    alt={packageData.tour_guide_id.name}
                    className="w-20 h-20 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-bold text-lg">{packageData.tour_guide_id.name}</h4>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <StarIcon className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span>{packageData.tour_guide_id.average_rating?.toFixed(1)} Rating</span>
                    </div>
                    <button
                      onClick={() => navigate(`/provider/${packageData.tour_guide_id._id}`)}
                      className="mt-2 text-sm text-orange-600 hover:underline"
                    >
                      View Profile →
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-6">
              <div className="mb-6">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-4xl font-bold text-gray-900">
                    ${packageData.price_per_person || packageData.price}
                  </span>
                  <span className="text-gray-500">
                    {type === 'tour' ? '/ person' : type === 'food' ? '/ package' : '/ night'}
                  </span>
                </div>
                {packageData.average_rating && (
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <StarIcon
                          key={i}
                          className={`w-5 h-5 ${i < Math.floor(packageData.average_rating)
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                            }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-600">({packageData.total_reviews} reviews)</span>
                  </div>
                )}
              </div>

              {!showBookingForm ? (
                <div className="space-y-3">
                  <button
                    onClick={() => setShowBookingForm(true)}
                    className="w-full py-3 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition"
                  >
                    Book Now
                  </button>

                  {/* Chat with Provider Button */}
                  {packageData?.provider_id && (
                    <StartChatButton
                      providerId={packageData.provider_id._id || packageData.provider_id}
                      providerName={packageData.provider_id.name || packageData.provider_id.business_name || 'Provider'}
                      variant="outline"
                      className="w-full"
                    />
                  )}
                </div>
              ) : (
                <form onSubmit={handleBooking} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      required
                      value={bookingData.start_date}
                      onChange={(e) => setBookingData({ ...bookingData, start_date: e.target.value })}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      required
                      value={bookingData.end_date}
                      onChange={(e) => setBookingData({ ...bookingData, end_date: e.target.value })}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Number of {type === 'tour' ? 'People' : type === 'hotel' ? 'Guests' : 'Servings'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={bookingData.number_of_people}
                      onChange={(e) => setBookingData({ ...bookingData, number_of_people: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Special Requests (Optional)
                    </label>
                    <textarea
                      rows="3"
                      value={bookingData.special_requests}
                      onChange={(e) => setBookingData({ ...bookingData, special_requests: e.target.value })}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                      placeholder="Any special requirements..."
                    />
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Base Price</span>
                      <span className="font-semibold">${packageData.price_per_person || packageData.price}</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">× {bookingData.number_of_people}</span>
                      <span className="font-semibold">
                        ${((packageData.price_per_person || packageData.price) * bookingData.number_of_people).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <span className="text-lg font-bold">Total</span>
                      <span className="text-lg font-bold text-orange-600">
                        ${((packageData.price_per_person || packageData.price) * bookingData.number_of_people).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBookingForm(false)}
                      className="flex-1 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600"
                    >
                      Confirm Booking
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-6 pt-6 border-t space-y-3 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <ShieldCheckIcon className="w-5 h-5 text-green-500" />
                  <span>Free cancellation up to 24 hours before</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="w-5 h-5 text-green-500" />
                  <span>Instant confirmation</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageDetailView;
