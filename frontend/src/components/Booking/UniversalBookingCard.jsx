/**
 * UniversalBookingCard Component
 * 
 * A comprehensive booking card component that adapts to different user roles.
 * Displays booking information and role-specific actions.
 */

import React, { useState } from 'react';
import {
    CalendarIcon,
    ClockIcon,
    UserIcon,
    MapPinIcon,
    CurrencyDollarIcon,
    CheckCircleIcon,
    XCircleIcon,
    XMarkIcon,
    EyeIcon,
    StarIcon,
    ChatBubbleLeftIcon
} from '@heroicons/react/24/outline';
import { formatBookingForDisplay, handleBookingAction } from '../../utils/bookingHelpers.js';

/**
 * UniversalBookingCard Component
 * 
 * @param {Object} booking - Booking object
 * @param {string} userRole - Current user's role
 * @param {Function} onAction - Callback when action is performed
 * @param {Function} onViewDetails - Callback when view details is clicked
 * @param {boolean} compact - Whether to show compact version
 */
const UniversalBookingCard = ({
    booking,
    userRole,
    onAction,
    onViewDetails,
    compact = false
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const [showActions, setShowActions] = useState(false);

    const formattedBooking = formatBookingForDisplay(booking, userRole);

    const handleActionClick = async (actionType, additionalData = {}) => {
        setIsLoading(true);
        try {
            const result = await handleBookingAction(actionType, booking, additionalData);
            if (onAction) {
                onAction(actionType, booking, result);
            }
        } catch (error) {
            console.error('Error performing action:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const renderStatusBadge = () => {
        const { status_badge } = formattedBooking;
        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status_badge.color}`}>
                {status_badge.label}
            </span>
        );
    };

    const renderServiceIcon = () => {
        const icons = {
            tour_guide: UserIcon,
            food_provider: CurrencyDollarIcon,
            event_manager: CalendarIcon,
            hotel_manager: MapPinIcon
        };

        const IconComponent = icons[booking.provider_type] || UserIcon;
        return <IconComponent className="h-5 w-5 text-gray-400" />;
    };

    const renderRoleSpecificInfo = () => {
        if (userRole === 'tourist') {
            const { provider_info } = formattedBooking;
            return (
                <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                        {provider_info.image ? (
                            <img
                                className="h-10 w-10 rounded-full object-cover"
                                src={provider_info.image}
                                alt={provider_info.name}
                            />
                        ) : (
                            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                                {renderServiceIcon()}
                            </div>
                        )}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900">
                            {provider_info.business_name || provider_info.name}
                        </p>
                        <p className="text-sm text-gray-500 capitalize">
                            {provider_info.type.replace('_', ' ')}
                        </p>
                    </div>
                </div>
            );
        } else {
            const { customer_info } = formattedBooking;
            return (
                <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                        {customer_info.image ? (
                            <img
                                className="h-10 w-10 rounded-full object-cover"
                                src={customer_info.image}
                                alt={customer_info.name}
                            />
                        ) : (
                            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                                <UserIcon className="h-5 w-5 text-gray-400" />
                            </div>
                        )}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900">
                            {customer_info.name}
                        </p>
                        <p className="text-sm text-gray-500">
                            {customer_info.email}
                        </p>
                    </div>
                </div>
            );
        }
    };

    const renderActionButtons = () => {
        const { actions } = formattedBooking;

        return (
            <div className="flex flex-wrap gap-2">
                {actions.map((action, index) => {
                    const getButtonStyles = (variant) => {
                        const styles = {
                            primary: 'bg-blue-600 hover:bg-blue-700 text-white',
                            success: 'bg-green-600 hover:bg-green-700 text-white',
                            danger: 'bg-red-600 hover:bg-red-700 text-white',
                            outline: 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                        };
                        return styles[variant] || styles.outline;
                    };

                    const handleClick = () => {
                        if (action.type === 'view') {
                            onViewDetails && onViewDetails(booking);
                        } else {
                            // For approve/reject actions, you might want to show a modal
                            // For now, we'll call the action directly
                            handleActionClick(action.type);
                        }
                    };

                    return (
                        <button
                            key={index}
                            onClick={handleClick}
                            disabled={isLoading}
                            className={`inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium transition-colors duration-200 ${getButtonStyles(action.variant)} ${isLoading ? 'opacity-50 cursor-not-allowed' : ''
                                }`}
                        >
                            {action.label}
                        </button>
                    );
                })}
            </div>
        );
    };

    if (compact) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        {renderRoleSpecificInfo()}
                    </div>
                    <div className="flex items-center space-x-2">
                        {renderStatusBadge()}
                        <button
                            onClick={() => onViewDetails && onViewDetails(booking)}
                            className="p-1 text-gray-400 hover:text-gray-600"
                        >
                            <EyeIcon className="h-4 w-4" />
                        </button>
                    </div>
                </div>
                <div className="mt-2 flex items-center text-sm text-gray-500">
                    <CalendarIcon className="h-4 w-4 mr-1" />
                    {formattedBooking.formatted_date}
                    {formattedBooking.formatted_time !== 'N/A' && (
                        <>
                            <ClockIcon className="h-4 w-4 ml-4 mr-1" />
                            {formattedBooking.formatted_time}
                        </>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
            <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                        {renderRoleSpecificInfo()}
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                        {renderStatusBadge()}
                    </div>
                </div>

                {/* Booking Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                        <CalendarIcon className="h-4 w-4 mr-2 text-gray-400" />
                        <span>{formattedBooking.formatted_date}</span>
                    </div>

                    {formattedBooking.formatted_time !== 'N/A' && (
                        <div className="flex items-center text-sm text-gray-600">
                            <ClockIcon className="h-4 w-4 mr-2 text-gray-400" />
                            <span>{formattedBooking.formatted_time}</span>
                        </div>
                    )}

                    <div className="flex items-center text-sm text-gray-600">
                        <UserIcon className="h-4 w-4 mr-2 text-gray-400" />
                        <span>{booking.number_of_people} people</span>
                    </div>

                    {(booking.final_price || booking.estimated_price) && (
                        <div className="flex items-center text-sm text-gray-600">
                            <CurrencyDollarIcon className="h-4 w-4 mr-2 text-gray-400" />
                            <span>${booking.final_price || booking.estimated_price}</span>
                        </div>
                    )}
                </div>

                {/* Location */}
                {booking.location && (
                    <div className="flex items-center text-sm text-gray-600 mb-4">
                        <MapPinIcon className="h-4 w-4 mr-2 text-gray-400" />
                        <span>{booking.location}</span>
                    </div>
                )}

                {/* Special Requests */}
                {booking.special_requests && (
                    <div className="mb-4">
                        <div className="flex items-start">
                            <ChatBubbleLeftIcon className="h-4 w-4 mr-2 text-gray-400 mt-0.5" />
                            <div>
                                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                    Special Requests
                                </p>
                                <p className="text-sm text-gray-600 mt-1">{booking.special_requests}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Provider Response */}
                {booking.provider_response && (
                    <div className="mb-4">
                        <div className="bg-gray-50 rounded-md p-3">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                                Provider Response
                            </p>
                            <p className="text-sm text-gray-700">{booking.provider_response}</p>
                        </div>
                    </div>
                )}

                {/* Booking Reference */}
                <div className="text-xs text-gray-400 mb-4">
                    Booking ID: {formattedBooking.booking_reference}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between">
                    <div className="flex-1">
                        {renderActionButtons()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UniversalBookingCard;