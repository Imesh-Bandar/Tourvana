/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import touristService from '../../../services/touristService';
import {
  MagnifyingGlassIcon,
  MapPinIcon,
  CalendarIcon,
  StarIcon,
  HeartIcon,
  ClockIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';

// ==================== Utility Components ====================

const LoadingSpinner = ({ size = 'md', message }) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className={`animate-spin rounded-full border-b-2 border-blue-600 ${sizeClasses[size]}`} />
      {message && <p className="mt-3 text-gray-600 text-sm">{message}</p>}
    </div>
  );
};

const Alert = ({ type = 'error', message, onClose }) => {
  const styles = {
    error: 'bg-red-50 border-red-200 text-red-700',
    success: 'bg-green-50 border-green-200 text-green-700',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    info: 'bg-blue-50 border-blue-200 text-blue-700'
  };

  return (
    <div className={`${styles[type]} border px-4 py-3 rounded-xl flex items-start gap-3 animate-slideDown`}>
      <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      <span className="flex-1 text-sm font-medium">{message}</span>
      {onClose && (
        <button onClick={onClose} className="text-current opacity-70 hover:opacity-100 transition-opacity">
          <XMarkIcon className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="text-center py-12">
    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
      <Icon className="w-8 h-8 text-gray-400" />
    </div>
    <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600 mb-4">{description}</p>
    {action}
  </div>
);

const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    primary: 'bg-blue-100 text-blue-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
    orange: 'bg-orange-100 text-orange-800'
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

const Rating = ({ value, count, showCount = true }) => (
  <div className="flex items-center gap-1">
    <StarSolidIcon className="w-4 h-4 text-yellow-400" />
    <span className="text-sm font-medium text-gray-900">{value}</span>
    {showCount && count && (
      <span className="text-sm text-gray-500">({count})</span>
    )}
  </div>
);

// ==================== Form Components ====================

const FormSelect = ({ label, icon: Icon, ...props }) => (
  <div>
    {label && <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>}
    <div className="relative">
      {Icon && <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />}
      <select
        className={`w-full ${Icon ? 'pl-10' : 'pl-3'} pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white`}
        {...props}
      />
    </div>
  </div>
);

const FormInput = ({ label, icon: Icon, ...props }) => (
  <div>
    {label && <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>}
    <div className="relative">
      {Icon && <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />}
      <input
        className={`w-full ${Icon ? 'pl-10' : 'pl-3'} pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors`}
        {...props}
      />
    </div>
  </div>
);

// ==================== Tab Navigation ====================

const TabButton = ({ icon: Icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-6 py-4 border-b-2 font-medium text-sm
      transition-all duration-200 whitespace-nowrap
      ${isActive
        ? 'border-blue-500 text-blue-600 bg-blue-50'
        : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300 hover:bg-gray-50'
      }
    `}
  >
    <Icon className="w-5 h-5" />
    <span>{label}</span>
  </button>
);

// ==================== Provider Card ====================

const ProviderCard = ({ provider, type, onBook, onToggleFavorite, isFavorited }) => {
  const getTypeSpecificInfo = () => {
    switch (type) {
      case 'food_provider':
        return provider.roles?.food_provider && (
          <>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {provider.roles.food_provider.cuisine_type?.slice(0, 3).map((cuisine, idx) => (
                <Badge key={idx} variant="orange">{cuisine}</Badge>
              ))}
            </div>
            {provider.averagePrice && (
              <p className="text-sm text-gray-600 font-medium">
                Avg. ${provider.averagePrice}
              </p>
            )}
          </>
        );

      case 'tour_guide':
        return provider.roles?.tour_guide && (
          <div className="space-y-1">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Level:</span> {provider.roles.tour_guide.experience_level}
            </p>
            <p className="text-sm font-semibold text-blue-600">
              ${provider.roles.tour_guide.hourly_rate}/hour
            </p>
          </div>
        );

      case 'hotel_manager':
        return provider.roles?.hotel_manager && (
          <div className="space-y-1">
            <p className="text-sm text-gray-600 line-clamp-2">
              {provider.roles.hotel_manager.description}
            </p>
            {provider.roles.hotel_manager.facilities && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {provider.roles.hotel_manager.facilities.slice(0, 3).map((facility, idx) => (
                  <Badge key={idx} variant="primary">{facility}</Badge>
                ))}
              </div>
            )}
          </div>
        );

      case 'event_manager':
        return provider.roles?.event_manager && (
          <div className="space-y-1">
            <p className="text-sm font-medium text-gray-900">
              {provider.roles.event_manager.organization_name}
            </p>
            <p className="text-sm text-gray-600 line-clamp-2">
              {provider.roles.event_manager.description}
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 group">
      <div className="relative h-48 bg-gradient-to-br from-blue-100 to-purple-100 overflow-hidden">
        {provider.profile_picture ? (
          <img
            src={provider.profile_picture}
            alt={provider.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">
            {type === 'food_provider' && '🍽️'}
            {type === 'tour_guide' && '🗺️'}
            {type === 'hotel_manager' && '🏨'}
            {type === 'event_manager' && '🎉'}
          </div>
        )}
        
        <button
          onClick={() => onToggleFavorite(provider._id)}
          className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white shadow-sm transition-all hover:scale-110"
        >
          {isFavorited ? (
            <HeartSolidIcon className="w-5 h-5 text-red-500" />
          ) : (
            <HeartIcon className="w-5 h-5 text-gray-700" />
          )}
        </button>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">{provider.name}</h3>
          <Rating value={4.8} count={127} showCount={false} />
        </div>

        <p className="text-gray-500 text-sm mb-4">{provider.email}</p>

        {getTypeSpecificInfo()}

        <button
          onClick={() => onBook(provider, type)}
          className="w-full mt-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2.5 px-4 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-sm hover:shadow-md"
        >
          Book Now
        </button>
      </div>
    </div>
  );
};

// ==================== Search Tab ====================

const SearchTab = ({ 
  searchFilters, 
  setSearchFilters, 
  searchResults, 
  loading, 
  onSearch, 
  onBook, 
  onToggleFavorite, 
  favorites, 
  providerTypes 
}) => {
  const updateFilter = (key, value) => {
    setSearchFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Search Filters Card */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Find Your Perfect Experience</h3>
        
        {/* Primary Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <FormSelect
            label="Service Type"
            value={searchFilters.type}
            onChange={(e) => updateFilter('type', e.target.value)}
          >
            {providerTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.icon} {type.label}
              </option>
            ))}
          </FormSelect>

          <FormInput
            label="Location"
            icon={MapPinIcon}
            type="text"
            placeholder="Enter location"
            value={searchFilters.location}
            onChange={(e) => updateFilter('location', e.target.value)}
          />

          <FormInput
            label="Date"
            icon={CalendarIcon}
            type="date"
            value={searchFilters.date}
            onChange={(e) => updateFilter('date', e.target.value)}
          />

          <FormSelect
            label="Price Range"
            value={searchFilters.priceRange}
            onChange={(e) => updateFilter('priceRange', e.target.value)}
          >
            <option value="">Any Price</option>
            <option value="0-50">$0 - $50</option>
            <option value="50-100">$50 - $100</option>
            <option value="100-200">$100 - $200</option>
            <option value="200-500">$200 - $500</option>
            <option value="500-">$500+</option>
          </FormSelect>
        </div>

        {/* Type-Specific Filters */}
        {(searchFilters.type === 'food_provider' || 
          searchFilters.type === 'event_manager' || 
          searchFilters.type === 'hotel_manager') && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
            {searchFilters.type === 'food_provider' && (
              <FormInput
                label="Cuisine Type"
                type="text"
                placeholder="e.g., Italian, Asian"
                value={searchFilters.cuisine}
                onChange={(e) => updateFilter('cuisine', e.target.value)}
              />
            )}

            {searchFilters.type === 'event_manager' && (
              <FormSelect
                label="Event Category"
                value={searchFilters.eventCategory}
                onChange={(e) => updateFilter('eventCategory', e.target.value)}
              >
                <option value="">All Categories</option>
                <option value="concert">Concerts</option>
                <option value="festival">Festivals</option>
                <option value="workshop">Workshops</option>
                <option value="tour">Tours</option>
              </FormSelect>
            )}

            {searchFilters.type === 'hotel_manager' && (
              <FormInput
                label="Hotel Facilities"
                type="text"
                placeholder="e.g., WiFi, Pool, Spa"
                value={searchFilters.hotelFacilities}
                onChange={(e) => updateFilter('hotelFacilities', e.target.value)}
              />
            )}
          </div>
        )}

        {/* Search Button */}
        <div className="flex justify-center">
          <button
            onClick={onSearch}
            disabled={loading}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <MagnifyingGlassIcon className="w-5 h-5" />
                <span>Search Experiences</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Search Results */}
      {searchResults && (
        <SearchResults
          results={searchResults}
          onBook={onBook}
          onToggleFavorite={onToggleFavorite}
          favorites={favorites}
        />
      )}
    </div>
  );
};

// ==================== Search Results ====================

const SearchResults = ({ results, onBook, onToggleFavorite, favorites }) => {
  const renderProviderGrid = (providers, type, title, emoji) => (
    providers?.data?.length > 0 && (
      <div className="mb-10">
        <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center gap-2">
          <span className="text-2xl">{emoji}</span>
          {title}
          <Badge variant="primary">{providers.data.length}</Badge>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {providers.data.map(provider => (
            <ProviderCard
              key={provider._id}
              provider={provider}
              type={type}
              onBook={onBook}
              onToggleFavorite={onToggleFavorite}
              isFavorited={favorites.includes(provider._id)}
            />
          ))}
        </div>
      </div>
    )
  );

  const hasResults = results.type === 'all' 
    ? results.totalResults > 0 
    : results.count > 0;

  if (!hasResults) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <EmptyState
          icon={MagnifyingGlassIcon}
          title="No results found"
          description="Try adjusting your search filters or location to find more options."
          action={
            <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
              Clear all filters
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {results.type === 'all' ? (
        <>
          {renderProviderGrid(results.foodProviders, 'food_provider', 'Food & Dining', '🍽️')}
          {renderProviderGrid(results.eventManagers, 'event_manager', 'Events & Activities', '🎉')}
          {renderProviderGrid(results.hotelManagers, 'hotel_manager', 'Hotels & Accommodations', '🏨')}
          {renderProviderGrid(results.tourGuides, 'tour_guide', 'Tour Guides', '🗺️')}
        </>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              Search Results
            </h3>
            <Badge variant="primary">{results.count} found</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.data?.map(provider => (
              <ProviderCard
                key={provider._id}
                provider={provider}
                type={results.type}
                onBook={onBook}
                onToggleFavorite={onToggleFavorite}
                isFavorited={favorites.includes(provider._id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== Bookings Tab ====================

const BookingCard = ({ booking, type, onCancel }) => {
  const getStatusVariant = (status) => {
    const variants = {
      pending: 'warning',
      confirmed: 'success',
      completed: 'default',
      cancelled: 'danger'
    };
    return variants[status] || 'default';
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <p className="font-semibold text-gray-900">{booking.provider_id?.name}</p>
          <p className="text-sm text-gray-600 mt-1">
            ${booking.total_amount || booking.amount}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {new Date(booking.order_date || booking.booking_date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>
        <Badge variant={getStatusVariant(booking.status)}>
          {booking.status}
        </Badge>
      </div>
      
      {booking.status === 'pending' && (
        <button
          onClick={() => onCancel(type, booking._id)}
          className="text-sm text-red-600 hover:text-red-700 font-medium"
        >
          Cancel Booking
        </button>
      )}
    </div>
  );
};

const BookingsTab = ({ bookings, loading, onCancelBooking }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <LoadingSpinner message="Loading your bookings..." />
      </div>
    );
  }

  const hasBookings = bookings && Object.values(bookings).some(arr => arr?.length > 0);

  if (!hasBookings) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <EmptyState
          icon={ClockIcon}
          title="No bookings yet"
          description="Start exploring and book your first experience!"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Your Bookings</h3>
        
        <div className="space-y-6">
          {bookings.foodOrders?.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="text-xl">🍽️</span> Food Orders
                <Badge variant="primary">{bookings.foodOrders.length}</Badge>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookings.foodOrders.map(order => (
                  <BookingCard
                    key={order._id}
                    booking={order}
                    type="food"
                    onCancel={onCancelBooking}
                  />
                ))}
              </div>
            </div>
          )}

          {bookings.hotelBookings?.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="text-xl">🏨</span> Hotel Reservations
                <Badge variant="primary">{bookings.hotelBookings.length}</Badge>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookings.hotelBookings.map(booking => (
                  <BookingCard
                    key={booking._id}
                    booking={booking}
                    type="hotel"
                    onCancel={onCancelBooking}
                  />
                ))}
              </div>
            </div>
          )}

          {bookings.eventBookings?.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="text-xl">🎉</span> Event Bookings
                <Badge variant="primary">{bookings.eventBookings.length}</Badge>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookings.eventBookings.map(booking => (
                  <BookingCard
                    key={booking._id}
                    booking={booking}
                    type="event"
                    onCancel={onCancelBooking}
                  />
                ))}
              </div>
            </div>
          )}

          {bookings.tourBookings?.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="text-xl">🗺️</span> Tour Bookings
                <Badge variant="primary">{bookings.tourBookings.length}</Badge>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookings.tourBookings.map(booking => (
                  <BookingCard
                    key={booking._id}
                    booking={booking}
                    type="tour"
                    onCancel={onCancelBooking}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==================== Favorites Tab ====================

const FavoritesTab = ({ favorites }) => {
  if (favorites.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <EmptyState
          icon={HeartIcon}
          title="No favorites yet"
          description="Heart the providers you love to save them here for quick access!"
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        Your Favorites
        <Badge variant="danger">{favorites.length}</Badge>
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Favorite providers would be rendered here */}
      </div>
    </div>
  );
};

// ==================== Booking Modal ====================

const BookingModal = ({ provider, onClose, onConfirm }) => {
  const [bookingData, setBookingData] = useState({
    date: '',
    time: '',
    guests: 1,
    specialRequests: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(bookingData);
  };

  const updateField = (field, value) => {
    setBookingData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl animate-slideUp">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">Book {provider.name}</h3>
              <p className="text-sm text-gray-600 mt-1">Complete your booking details</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
          
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Date"
                type="date"
                required
                value={bookingData.date}
                onChange={(e) => updateField('date', e.target.value)}
              />
              
              <FormInput
                label="Time"
                type="time"
                required
                value={bookingData.time}
                onChange={(e) => updateField('time', e.target.value)}
              />
            </div>

            <FormInput
              label="Number of Guests"
              type="number"
              min="1"
              max="50"
              required
              value={bookingData.guests}
              onChange={(e) => updateField('guests', parseInt(e.target.value))}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Special Requests
              </label>
              <textarea
                rows={4}
                value={bookingData.specialRequests}
                onChange={(e) => updateField('specialRequests', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                placeholder="Any special requirements or requests..."
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
              >
                Confirm Booking
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// ==================== Main Dashboard Component ====================

function TouristDashboardNew() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('search');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [searchFilters, setSearchFilters] = useState({
    type: 'all',
    location: '',
    date: '',
    startDate: '',
    endDate: '',
    priceRange: '',
    cuisine: '',
    eventCategory: '',
    hotelFacilities: ''
  });

  const [searchResults, setSearchResults] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);

  useEffect(() => {
    if (activeTab === 'bookings') {
      loadBookings();
    }
  }, [activeTab]);

  const handleSearch = async () => {
    try {
      setLoading(true);
      setError('');
      
      const filters = { ...searchFilters };
      Object.keys(filters).forEach(key => {
        if (!filters[key]) delete filters[key];
      });

      const response = await touristService.searchProviders(filters);
      setSearchResults(response);
    } catch (error) {
      console.error('Search error:', error);
      setError('Failed to search providers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadBookings = async () => {
    try {
      setLoading(true);
      const response = await touristService.getUserBookings();
      setBookings(response.data);
    } catch (error) {
      console.error('Load bookings error:', error);
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleBookProvider = (provider, type) => {
    setSelectedProvider({ ...provider, type });
    setShowBookingModal(true);
  };

  const handleConfirmBooking = async (bookingData) => {
    try {
      // API call would go here
      console.log('Booking confirmed:', bookingData);
      setShowBookingModal(false);
      setError('');
    } catch {
      setError('Failed to create booking. Please try again.');
    }
  };

  const toggleFavorite = (providerId) => {
    setFavorites(prev => 
      prev.includes(providerId) 
        ? prev.filter(id => id !== providerId)
        : [...prev, providerId]
    );
  };

  const tabs = [
    { id: 'search', label: 'Search & Book', icon: MagnifyingGlassIcon },
    { id: 'bookings', label: 'My Bookings', icon: ClockIcon },
    { id: 'favorites', label: 'Favorites', icon: HeartIcon }
  ];

  const providerTypes = [
    { value: 'all', label: 'All Services', icon: '🏖️' },
    { value: 'food_provider', label: 'Food & Dining', icon: '🍽️' },
    { value: 'event_manager', label: 'Events', icon: '🎉' },
    { value: 'hotel_manager', label: 'Hotels', icon: '🏨' },
    { value: 'tour_guide', label: 'Tour Guides', icon: '🗺️' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Header */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 rounded-2xl shadow-xl p-8 mb-8 overflow-hidden relative">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                Welcome back, {user?.name}!
              </h1>
              <p className="text-blue-100 text-lg">Ready for your next adventure?</p>
            </div>
            <div className="hidden lg:flex items-center gap-8 text-white">
              <div className="text-center p-4 bg-white/10 backdrop-blur-sm rounded-xl">
                <div className="text-3xl font-bold">12</div>
                <div className="text-sm text-blue-100 mt-1">Total Trips</div>
              </div>
              <div className="text-center p-4 bg-white/10 backdrop-blur-sm rounded-xl">
                <div className="text-3xl font-bold">{favorites.length}</div>
                <div className="text-sm text-blue-100 mt-1">Favorites</div>
              </div>
              <div className="text-center p-4 bg-white/10 backdrop-blur-sm rounded-xl">
                <div className="text-3xl font-bold">4.9</div>
                <div className="text-sm text-blue-100 mt-1">Your Rating</div>
              </div>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6">
            <Alert type="error" message={error} onClose={() => setError('')} />
          </div>
        )}

        {/* Tab Navigation */}
        <div className="bg-white shadow-sm rounded-xl mb-8 overflow-hidden border border-gray-100">
          <nav className="flex overflow-x-auto" aria-label="Tabs">
            {tabs.map((tab) => (
              <TabButton
                key={tab.id}
                icon={tab.icon}
                label={tab.label}
                isActive={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              />
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'search' && (
            <SearchTab
              searchFilters={searchFilters}
              setSearchFilters={setSearchFilters}
              searchResults={searchResults}
              loading={loading}
              onSearch={handleSearch}
              onBook={handleBookProvider}
              onToggleFavorite={toggleFavorite}
              favorites={favorites}
              providerTypes={providerTypes}
            />
          )}

          {activeTab === 'bookings' && (
            <BookingsTab
              bookings={bookings}
              loading={loading}
              onCancelBooking={(type, id) => console.log('Cancel booking:', type, id)}
            />
          )}

          {activeTab === 'favorites' && (
            <FavoritesTab favorites={favorites} />
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedProvider && (
        <BookingModal
          provider={selectedProvider}
          onClose={() => setShowBookingModal(false)}
          onConfirm={handleConfirmBooking}
        />
      )}
    </div>
  );
}

export default TouristDashboardNew;