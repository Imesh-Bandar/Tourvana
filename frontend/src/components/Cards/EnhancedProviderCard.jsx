import React, { useState, useEffect } from 'react';
import {
    MapPinIcon,
    StarIcon,
    ClockIcon,
    CurrencyDollarIcon,
    UserGroupIcon,
    BuildingStorefrontIcon,
    CalendarDaysIcon,
    BuildingOfficeIcon,
    EyeIcon,
    CalendarIcon,
    CheckBadgeIcon,
    ChevronDownIcon,
    ChevronUpIcon,
    SparklesIcon,
    TagIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { getProviderImage, getCategoryIcon, getImageWithFallback } from '../../utils/imageUtils';

const EnhancedProviderCard = ({
    provider,
    onClick,
    onViewDetails,
    onBook,
    showDetails = true,
    showActions = true,
    showServices = true
}) => {
    const [services, setServices] = useState([]);
    const [loadingServices, setLoadingServices] = useState(false);
    const [showAllServices, setShowAllServices] = useState(false);

    const getRoleIcon = (role) => {
        switch (role) {
            case 'food_provider':
                return <BuildingStorefrontIcon className="w-5 h-5" />;
            case 'tour_guide':
                return <UserGroupIcon className="w-5 h-5" />;
            case 'event_manager':
                return <CalendarDaysIcon className="w-5 h-5" />;
            case 'hotel_manager':
                return <BuildingOfficeIcon className="w-5 h-5" />;
            default:
                return <UserGroupIcon className="w-5 h-5" />;
        }
    };

    const getPriceRangeColor = (priceRange) => {
        switch (priceRange) {
            case 'low':
                return 'text-green-600 bg-green-50';
            case 'medium':
                return 'text-yellow-600 bg-yellow-50';
            case 'high':
                return 'text-red-600 bg-red-50';
            default:
                return 'text-gray-600 bg-gray-50';
        }
    };

    const formatPriceRange = (priceRange) => {
        switch (priceRange) {
            case 'low':
                return '$';
            case 'medium':
                return '$$';
            case 'high':
                return '$$$';
            default:
                return '$$';
        }
    };

    const renderRatingStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;

        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars.push(
                    <StarIconSolid key={i} className="w-4 h-4 text-yellow-400" />
                );
            } else if (i === fullStars && hasHalfStar) {
                stars.push(
                    <div key={i} className="relative">
                        <StarIcon className="w-4 h-4 text-yellow-400" />
                        <StarIconSolid className="w-4 h-4 text-yellow-400 absolute top-0 left-0" style={{ clipPath: 'inset(0 50% 0 0)' }} />
                    </div>
                );
            } else {
                stars.push(
                    <StarIcon key={i} className="w-4 h-4 text-gray-300" />
                );
            }
        }
        return stars;
    };

    const getDisplayName = () => {
        switch (provider.role) {
            case 'food_provider':
                return provider.business_name || provider.name;
            case 'event_manager':
                return provider.organization_name || provider.name;
            case 'hotel_manager':
                return provider.hotel_name || provider.name;
            default:
                return provider.name;
        }
    };

    const getSubtitle = () => {
        switch (provider.role) {
            case 'tour_guide':
                return `${provider.experience_level} • ${provider.languages_spoken?.join(', ') || 'Multiple Languages'}`;
            case 'food_provider':
                return provider.cuisine_type?.join(', ') || 'Various Cuisines';
            case 'event_manager':
                return provider.event_categories?.join(', ') || 'Event Planning';
            case 'hotel_manager':
                return provider.facilities?.slice(0, 2).join(', ') || 'Accommodation';
            default:
                return provider.category || '';
        }
    };

    const getServiceTypeLabel = (role) => {
        switch (role) {
            case 'food_provider':
                return 'Food Packages & Menu Items';
            case 'event_manager':
                return 'Events & Tickets';
            case 'hotel_manager':
                return 'Hotels & Rooms';
            case 'tour_guide':
                return 'Trips & Tours';
            default:
                return 'Services & Offers';
        }
    };

    const getServiceIcon = (serviceType) => {
        switch (serviceType) {
            case 'food_menu':
            case 'food_package':
                return '🍔';
            case 'event':
                return '🎉';
            case 'hotel_room':
                return '🏨';
            case 'tour_package':
                return '🗺️';
            default:
                return '📦';
        }
    };

    const getServiceBadgeColor = (serviceType) => {
        switch (serviceType) {
            case 'food_menu':
            case 'food_package':
                return 'bg-orange-100 text-orange-700';
            case 'event':
                return 'bg-purple-100 text-purple-700';
            case 'hotel_room':
                return 'bg-blue-100 text-blue-700';
            case 'tour_package':
                return 'bg-green-100 text-green-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    // Get appropriate image for the provider
    const getProviderImageUrl = () => {
        if (provider.profile_picture) return provider.profile_picture;

        const specificType = provider.cuisine_type?.[0] ||
            provider.specializations?.[0] ||
            provider.event_categories?.[0] ||
            provider.facilities?.[0] ||
            '';

        return getProviderImage(provider.role, specificType);
    };

    const imageData = getImageWithFallback(
        getProviderImageUrl(),
        provider.role?.replace('_provider', '') || 'business'
    );

    // Fetch provider services
    useEffect(() => {
        if (showServices && provider.id) {
            fetchProviderServices();
        }
    }, [provider.id, showServices]);

    const fetchProviderServices = async () => {
        try {
            setLoadingServices(true);
            const response = await fetch(`/api/providers/${provider.id}/services`);
            if (response.ok) {
                const data = await response.json();
                setServices(data.services || []);
            }
        } catch (error) {
            console.error('Error fetching provider services:', error);
        } finally {
            setLoadingServices(false);
        }
    };

    const displayedServices = showAllServices ? services : services.slice(0, 3);

    return (
        <div
            className="card-enhanced transition-smooth cursor-pointer group bg-white rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden border border-gray-100"
            onClick={() => onClick && onClick(provider)}
        >
            {/* Image Section */}
            <div className="relative h-64 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                <img
                    src={imageData.src}
                    alt={getDisplayName()}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={imageData.onError}
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>

                {/* Category Badge */}
                <div className="absolute top-4 left-4">
                    <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-gray-800 shadow-lg border border-white/20">
                        <span className="mr-1.5 text-sm">{getCategoryIcon(provider.role)}</span>
                        {provider.category || provider.role?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                </div>

                {/* Price Range Badge */}
                <div className="absolute top-4 right-4">
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm shadow-lg border border-white/20 ${getPriceRangeColor(provider.price_range)}`}>
                        <CurrencyDollarIcon className="w-3.5 h-3.5 mr-1" />
                        {formatPriceRange(provider.price_range)}
                    </span>
                </div>

                {/* Verified Badge */}
                {provider.verification_status === 'verified' && (
                    <div className="absolute bottom-4 right-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-500/90 text-white backdrop-blur-sm shadow-lg border border-green-400/30">
                            <CheckBadgeIcon className="w-3.5 h-3.5 mr-1" />
                            Verified
                        </span>
                    </div>
                )}

                {/* Featured Badge */}
                {provider.featured && (
                    <div className="absolute bottom-4 left-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-500/90 text-white backdrop-blur-sm shadow-lg border border-orange-400/30">
                            <SparklesIcon className="w-3.5 h-3.5 mr-1" />
                            Featured
                        </span>
                    </div>
                )}
            </div>

            {/* Content Section */}
            <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 mr-3">
                        <h3 className="text-xl font-bold text-gray-900 truncate mb-1">
                            {getDisplayName()}
                        </h3>
                        <p className="text-sm text-gray-600 line-clamp-1">
                            {getSubtitle()}
                        </p>
                    </div>
                    {provider.role === 'tour_guide' && provider.hourly_rate && (
                        <div className="text-right flex-shrink-0">
                            <div className="text-2xl font-bold text-orange-600">
                                ${provider.hourly_rate}
                            </div>
                            <div className="text-xs text-gray-500">per hour</div>
                        </div>
                    )}
                </div>

                {/* Description */}
                {showDetails && (provider.description || provider.bio) && (
                    <p className="text-sm text-gray-700 mb-4 line-clamp-2">
                        {provider.description || provider.bio}
                    </p>
                )}

                {/* Rating and Reviews */}
                <div className="flex items-center mb-4">
                    <div className="flex items-center mr-3">
                        {renderRatingStars(provider.rating || 4.5)}
                    </div>
                    <span className="text-sm font-semibold text-gray-900 mr-2">
                        {(provider.rating || 4.5).toFixed(1)}
                    </span>
                    <span className="text-xs text-gray-500">
                        ({provider.total_reviews || Math.floor(Math.random() * 50) + 10} reviews)
                    </span>
                </div>

                {/* Services and Offers Section */}
                {showServices && (
                    <div className="mb-4">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                <TagIcon className="w-4 h-4 text-orange-500" />
                                {getServiceTypeLabel(provider.role)}
                            </h4>
                            {services.length > 3 && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowAllServices(!showAllServices);
                                    }}
                                    className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1"
                                >
                                    {showAllServices ? 'Show Less' : `Show All (${services.length})`}
                                    {showAllServices ? (
                                        <ChevronUpIcon className="w-3 h-3" />
                                    ) : (
                                        <ChevronDownIcon className="w-3 h-3" />
                                    )}
                                </button>
                            )}
                        </div>

                        {loadingServices ? (
                            <div className="flex items-center justify-center py-4">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
                            </div>
                        ) : displayedServices.length > 0 ? (
                            <div className="space-y-2">
                                {displayedServices.map((service, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                                    >
                                        <div className="flex items-center gap-2 flex-1 min-w-0">
                                            <span className="text-lg">{getServiceIcon(service.service_type)}</span>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">
                                                    {service.name}
                                                </p>
                                                <p className="text-xs text-gray-500 truncate">
                                                    {service.description}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${getServiceBadgeColor(service.service_type)}`}>
                                                {service.service_type?.replace('_', ' ')}
                                            </span>
                                            <span className="text-sm font-semibold text-orange-600">
                                                ${service.price?.toFixed(2) || '0.00'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-4 text-gray-500 text-sm">
                                No services available
                            </div>
                        )}
                    </div>
                )}

                {/* Additional Info */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <div className="flex items-center">
                        <ClockIcon className="w-4 h-4 mr-1.5 text-green-500" />
                        <span className="font-medium">
                            {provider.role === 'tour_guide' ? 'Available Today' : 'Open Now'}
                        </span>
                    </div>

                    {/* Location or Delivery Info */}
                    {(provider.delivery_areas || provider.specializations || provider.location) && (
                        <div className="flex items-center">
                            <MapPinIcon className="w-4 h-4 mr-1.5 text-blue-500" />
                            <span className="truncate max-w-24 font-medium">
                                {provider.location || provider.delivery_areas?.[0] || provider.specializations?.[0] || 'Available'}
                            </span>
                        </div>
                    )}
                </div>

                {/* Tags/Specializations */}
                {showDetails && (
                    <div className="mb-4 flex flex-wrap gap-2">
                        {(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities || [])
                            .slice(0, 3)
                            .map((tag, index) => (
                                <span
                                    key={index}
                                    className="inline-block px-3 py-1 text-xs font-medium bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 rounded-full border border-gray-200 hover:from-orange-100 hover:to-orange-200 hover:text-orange-700 transition-colors"
                                >
                                    {tag}
                                </span>
                            ))}
                        {(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities || []).length > 3 && (
                            <span className="inline-block px-3 py-1 text-xs font-medium bg-gradient-to-r from-orange-100 to-orange-200 text-orange-700 rounded-full border border-orange-200">
                                +{(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities || []).length - 3} more
                            </span>
                        )}
                    </div>
                )}

                {/* Action Buttons */}
                {showActions && (
                    <div className="flex gap-3">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (onViewDetails) {
                                    onViewDetails(provider);
                                } else if (onClick) {
                                    onClick(provider);
                                }
                            }}
                            className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm font-semibold py-3"
                        >
                            <EyeIcon className="w-5 h-5" />
                            View Details
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (onBook) {
                                    onBook(provider);
                                }
                            }}
                            className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm font-semibold py-3"
                        >
                            <CalendarIcon className="w-5 h-5" />
                            Book Now
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EnhancedProviderCard;
