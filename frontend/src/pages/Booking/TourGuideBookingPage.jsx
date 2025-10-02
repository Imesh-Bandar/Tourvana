import React, { useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
    CalendarDaysIcon,
    UserGroupIcon,
    MapPinIcon,
    CurrencyDollarIcon,
    ArrowLeftIcon,
    ClockIcon,
    GlobeAltIcon
} from '@heroicons/react/24/outline';

const TourGuideBookingPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useContext(AuthContext);
    const provider = location.state?.provider;

    const [loading, setLoading] = useState(false);
    const [bookingDetails, setBookingDetails] = useState({
        booking_type: 'custom',
        destination: '',
        start_date: '',
        end_date: '',
        number_of_people: 1,
        travelers: [],
        contact_name: user?.name || '',
        contact_email: user?.email || '',
        contact_phone: '',
        language_preference: 'English',
        special_requests: '',
        dietary_requirements: [],
        accessibility_requirements: [],
        accommodation_preference: 'no_preference',
        transportation_required: false,
        accommodation_required: false,
        meals_required: false,
        custom_itinerary: '',
        custom_activities: [],
        emergency_contact: {
            name: '',
            phone: '',
            relationship: ''
        }
    });

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setBookingDetails(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleArrayInputChange = (name, value) => {
        const values = value.split(',').map(item => item.trim()).filter(Boolean);
        setBookingDetails(prev => ({
            ...prev,
            [name]: values
        }));
    };

    const handleEmergencyContactChange = (field, value) => {
        setBookingDetails(prev => ({
            ...prev,
            emergency_contact: {
                ...prev.emergency_contact,
                [field]: value
            }
        }));
    };

    const calculateDuration = () => {
        if (!bookingDetails.start_date || !bookingDetails.end_date) return 0;
        const start = new Date(bookingDetails.start_date);
        const end = new Date(bookingDetails.end_date);
        const timeDiff = end.getTime() - start.getTime();
        return Math.ceil(timeDiff / (1000 * 3600 * 24));
    };

    const getEstimatedCost = () => {
        const days = calculateDuration();
        const hourlyRate = provider?.roles?.tour_guide?.hourly_rate || 50;
        const basePrice = hourlyRate * 8 * days;

        let additionalCosts = 0;
        if (bookingDetails.transportation_required) additionalCosts += days * 30;
        if (bookingDetails.accommodation_required) additionalCosts += days * 100;
        if (bookingDetails.meals_required) additionalCosts += days * bookingDetails.number_of_people * 25;

        return basePrice + additionalCosts;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Validate provider exists and has valid ID
            if (!provider || !provider._id) {
                toast.error('Invalid tour guide selected');
                return;
            }

            // Validate that provider ID looks like a MongoDB ObjectId
            const objectIdRegex = /^[a-f\d]{24}$/i;
            if (!objectIdRegex.test(provider._id)) {
                toast.error('Invalid tour guide ID format');
                return;
            }

            const bookingData = {
                tour_guide_id: provider._id,
                booking_type: bookingDetails.booking_type,
                destination: bookingDetails.destination,
                start_date: bookingDetails.start_date,
                end_date: bookingDetails.end_date,
                number_of_people: bookingDetails.number_of_people,
                travelers: bookingDetails.travelers,
                contact_name: bookingDetails.contact_name,
                contact_email: bookingDetails.contact_email,
                contact_phone: bookingDetails.contact_phone,
                language_preference: bookingDetails.language_preference,
                special_requests: bookingDetails.special_requests,
                dietary_requirements: bookingDetails.dietary_requirements,
                accessibility_requirements: bookingDetails.accessibility_requirements,
                accommodation_preference: bookingDetails.accommodation_preference,
                transportation_required: bookingDetails.transportation_required,
                accommodation_required: bookingDetails.accommodation_required,
                meals_required: bookingDetails.meals_required,
                custom_itinerary: bookingDetails.custom_itinerary,
                custom_activities: bookingDetails.custom_activities,
                emergency_contact: bookingDetails.emergency_contact
            };

            console.log('Submitting booking data:', bookingData);

            const response = await api.tourGuideBooking.createBooking(bookingData);

            if (response.success) {
                toast.success('Tour booking request submitted successfully! The guide will respond shortly.');
                setTimeout(() => {
                    navigate('/tourist/dashboard');
                }, 2000);
            }
        } catch (err) {
            console.error('Error creating tour booking:', err);
            const errorMessage = err.response?.data?.message || err.message || 'Failed to create tour booking. Please try again.';
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    if (!provider) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">No Guide Selected</h2>
                    <p className="text-gray-600 mb-4">Please select a tour guide to book a tour.</p>
                    <button
                        onClick={() => navigate('/browse/tours')}
                        className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                    >
                        Browse Tour Guides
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
                        <div className="text-center">
                            <h1 className="text-2xl font-bold text-gray-900">{provider.name}</h1>
                            <p className="text-gray-600">Book Tour Guide</p>
                        </div>
                        <div className="w-20"></div>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Booking Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Tour Booking Details</h2>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Destination and Dates */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Destination *
                                        </label>
                                        <input
                                            type="text"
                                            name="destination"
                                            value={bookingDetails.destination}
                                            onChange={handleInputChange}
                                            required
                                            placeholder="Where would you like to visit?"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Start Date *
                                        </label>
                                        <input
                                            type="date"
                                            name="start_date"
                                            value={bookingDetails.start_date}
                                            onChange={handleInputChange}
                                            min={new Date().toISOString().split('T')[0]}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            End Date *
                                        </label>
                                        <input
                                            type="date"
                                            name="end_date"
                                            value={bookingDetails.end_date}
                                            onChange={handleInputChange}
                                            min={bookingDetails.start_date || new Date().toISOString().split('T')[0]}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                {calculateDuration() > 0 && (
                                    <p className="text-sm text-gray-600">
                                        Duration: {calculateDuration()} day{calculateDuration() > 1 ? 's' : ''}
                                    </p>
                                )}

                                {/* Group Size and Language */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Number of People *
                                        </label>
                                        <input
                                            type="number"
                                            name="number_of_people"
                                            value={bookingDetails.number_of_people}
                                            onChange={handleInputChange}
                                            min="1"
                                            max="20"
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Language Preference
                                        </label>
                                        <select
                                            name="language_preference"
                                            value={bookingDetails.language_preference}
                                            onChange={handleInputChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        >
                                            <option value="English">English</option>
                                            <option value="Spanish">Spanish</option>
                                            <option value="French">French</option>
                                            <option value="German">German</option>
                                            <option value="Chinese">Chinese</option>
                                            <option value="Japanese">Japanese</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                </div>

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

                                {/* Service Preferences */}
                                <div className="space-y-4">
                                    <h3 className="font-semibold text-gray-900">Service Preferences</h3>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Accommodation Preference
                                        </label>
                                        <select
                                            name="accommodation_preference"
                                            value={bookingDetails.accommodation_preference}
                                            onChange={handleInputChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        >
                                            <option value="no_preference">No Preference</option>
                                            <option value="budget">Budget</option>
                                            <option value="mid_range">Mid-range</option>
                                            <option value="luxury">Luxury</option>
                                        </select>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center">
                                            <input
                                                type="checkbox"
                                                name="transportation_required"
                                                checked={bookingDetails.transportation_required}
                                                onChange={handleInputChange}
                                                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                                            />
                                            <label className="ml-2 text-sm text-gray-700">
                                                Transportation required
                                            </label>
                                        </div>

                                        <div className="flex items-center">
                                            <input
                                                type="checkbox"
                                                name="accommodation_required"
                                                checked={bookingDetails.accommodation_required}
                                                onChange={handleInputChange}
                                                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                                            />
                                            <label className="ml-2 text-sm text-gray-700">
                                                Accommodation assistance required
                                            </label>
                                        </div>

                                        <div className="flex items-center">
                                            <input
                                                type="checkbox"
                                                name="meals_required"
                                                checked={bookingDetails.meals_required}
                                                onChange={handleInputChange}
                                                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                                            />
                                            <label className="ml-2 text-sm text-gray-700">
                                                Meal arrangements required
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* Special Requirements */}
                                <div className="space-y-4">
                                    <h3 className="font-semibold text-gray-900">Special Requirements</h3>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Dietary Requirements
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g., Vegetarian, Halal, Allergies (comma separated)"
                                            value={bookingDetails.dietary_requirements.join(', ')}
                                            onChange={(e) => handleArrayInputChange('dietary_requirements', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Accessibility Requirements
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g., Wheelchair access, Mobility assistance (comma separated)"
                                            value={bookingDetails.accessibility_requirements.join(', ')}
                                            onChange={(e) => handleArrayInputChange('accessibility_requirements', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Custom Activities
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g., Museum visits, Local cuisine tour (comma separated)"
                                            value={bookingDetails.custom_activities.join(', ')}
                                            onChange={(e) => handleArrayInputChange('custom_activities', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Custom Itinerary Details
                                        </label>
                                        <textarea
                                            name="custom_itinerary"
                                            value={bookingDetails.custom_itinerary}
                                            onChange={handleInputChange}
                                            rows="4"
                                            placeholder="Describe your ideal tour itinerary..."
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        ></textarea>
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
                                            placeholder="Any other special requests or information..."
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        ></textarea>
                                    </div>
                                </div>

                                {/* Emergency Contact */}
                                <div className="space-y-4">
                                    <h3 className="font-semibold text-gray-900">Emergency Contact</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Name
                                            </label>
                                            <input
                                                type="text"
                                                value={bookingDetails.emergency_contact.name}
                                                onChange={(e) => handleEmergencyContactChange('name', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Phone
                                            </label>
                                            <input
                                                type="tel"
                                                value={bookingDetails.emergency_contact.phone}
                                                onChange={(e) => handleEmergencyContactChange('phone', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Relationship
                                            </label>
                                            <input
                                                type="text"
                                                value={bookingDetails.emergency_contact.relationship}
                                                onChange={(e) => handleEmergencyContactChange('relationship', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Submitting Request...' : 'Submit Booking Request'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Guide Info & Pricing */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Tour Guide Info</h3>

                            <div className="flex items-center space-x-4 mb-4">
                                <img
                                    src={provider.profile_picture || '/api/placeholder/60/60'}
                                    alt={provider.name}
                                    className="w-12 h-12 rounded-full object-cover"
                                />
                                <div>
                                    <h4 className="font-medium text-gray-900">{provider.name}</h4>
                                    <p className="text-sm text-gray-600">Tour Guide</p>
                                </div>
                            </div>

                            {provider.roles?.tour_guide && (
                                <div className="space-y-3 mb-6">
                                    {provider.roles.tour_guide.hourly_rate && (
                                        <div className="flex items-center text-gray-700">
                                            <CurrencyDollarIcon className="w-5 h-5 mr-2" />
                                            <span>${provider.roles.tour_guide.hourly_rate}/hour</span>
                                        </div>
                                    )}

                                    {provider.roles.tour_guide.languages_spoken && (
                                        <div className="flex items-start text-gray-700">
                                            <GlobeAltIcon className="w-5 h-5 mr-2 mt-0.5" />
                                            <div>
                                                <span className="font-medium">Languages:</span>
                                                <p className="text-sm">{provider.roles.tour_guide.languages_spoken.join(', ')}</p>
                                            </div>
                                        </div>
                                    )}

                                    {provider.roles.tour_guide.specializations && (
                                        <div className="flex items-start text-gray-700">
                                            <MapPinIcon className="w-5 h-5 mr-2 mt-0.5" />
                                            <div>
                                                <span className="font-medium">Specializations:</span>
                                                <p className="text-sm">{provider.roles.tour_guide.specializations.join(', ')}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {calculateDuration() > 0 && (
                                <div className="border-t pt-4">
                                    <h4 className="font-semibold text-gray-900 mb-3">Estimated Cost</h4>

                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span>Guide services ({calculateDuration()} days):</span>
                                            <span>${(provider.roles?.tour_guide?.hourly_rate || 50) * 8 * calculateDuration()}</span>
                                        </div>

                                        {bookingDetails.transportation_required && (
                                            <div className="flex justify-between">
                                                <span>Transportation:</span>
                                                <span>${calculateDuration() * 30}</span>
                                            </div>
                                        )}

                                        {bookingDetails.accommodation_required && (
                                            <div className="flex justify-between">
                                                <span>Accommodation assistance:</span>
                                                <span>${calculateDuration() * 100}</span>
                                            </div>
                                        )}

                                        {bookingDetails.meals_required && (
                                            <div className="flex justify-between">
                                                <span>Meal arrangements:</span>
                                                <span>${calculateDuration() * bookingDetails.number_of_people * 25}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="border-t mt-3 pt-3">
                                        <div className="flex justify-between items-center font-bold">
                                            <span>Estimated Total:</span>
                                            <span>${getEstimatedCost()}</span>
                                        </div>
                                    </div>

                                    <p className="text-xs text-gray-500 mt-2">
                                        *Final price will be confirmed by the guide
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TourGuideBookingPage;