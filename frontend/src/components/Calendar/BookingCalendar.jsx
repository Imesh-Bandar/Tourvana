/**
 * BookingCalendar Component
 * 
 * A comprehensive calendar component for viewing booking dates across all user types.
 * Features enhanced visualization, filtering, and detailed booking information.
 * 
 * Features:
 * - Multi-user type support (tourists, providers)
 * - Enhanced booking visualization
 * - Interactive date selection
 * - Booking status indicators
 * - Responsive design
 * - Real-time data integration
 */

import React, { useState, useEffect } from 'react';

// === ICON IMPORTS ===
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CalendarIcon,
  ClockIcon,
  UserGroupIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  FunnelIcon,
  EyeIcon,
  RefreshIcon
} from '@heroicons/react/24/outline';

/**
 * BookingCalendar Component
 * 
 * @param {Array} bookings - Array of booking objects to display
 * @param {Function} onDateClick - Callback when a date is clicked
 * @param {string} userRole - Current user role (tourist, provider, etc.)
 * @param {Function} onRefresh - Optional callback to refresh booking data
 * @param {boolean} loading - Loading state for bookings
 */
const BookingCalendar = ({ 
  bookings = [], 
  onDateClick, 
  userRole = 'tourist', 
  onRefresh,
  loading = false 
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [calendarDays, setCalendarDays] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('month'); // month, week

  useEffect(() => {
    generateCalendar();
  }, [currentDate, bookings, statusFilter]);

  /**
   * Generate enhanced calendar with booking data
   */
  const generateCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevLastDay = new Date(year, month, 0);
    
    const firstDayOfWeek = firstDay.getDay();
    const lastDateOfMonth = lastDay.getDate();
    const prevLastDate = prevLastDay.getDate();
    
    const days = [];
    
    // Previous month days
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: prevLastDate - i,
        month: 'prev',
        fullDate: new Date(year, month - 1, prevLastDate - i)
      });
    }
    
    // Current month days
    for (let i = 1; i <= lastDateOfMonth; i++) {
      const fullDate = new Date(year, month, i);
      const dateStr = fullDate.toISOString().split('T')[0];
      
      // Filter bookings by date and status
      let dayBookings = bookings.filter(booking => {
        const bookingDate = getBookingDate(booking);
        const matchesDate = bookingDate === dateStr;
        const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
        return matchesDate && matchesStatus;
      });
      
      // Calculate booking statistics for the day
      const bookingStats = {
        total: dayBookings.length,
        pending: dayBookings.filter(b => b.status === 'pending').length,
        confirmed: dayBookings.filter(b => ['confirmed', 'approved'].includes(b.status)).length,
        completed: dayBookings.filter(b => b.status === 'completed').length,
        cancelled: dayBookings.filter(b => ['cancelled', 'rejected'].includes(b.status)).length
      };
      
      days.push({
        date: i,
        month: 'current',
        fullDate: fullDate,
        bookings: dayBookings,
        hasBookings: dayBookings.length > 0,
        bookingStats
      });
    }
    
    // Next month days
    const remainingDays = 42 - days.length; // 6 rows * 7 days
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: i,
        month: 'next',
        fullDate: new Date(year, month + 1, i)
      });
    }
    
    setCalendarDays(days);
  };

  const getBookingDate = (booking) => {
    // Extract date from different booking types
    const dateField = booking.booking_date || 
                     booking.start_date || 
                     booking.check_in_date || 
                     booking.tour_date ||
                     booking.event_date ||
                     booking.service_date ||
                     booking.createdAt;
    
    if (!dateField) return null;
    
    const date = new Date(dateField);
    return date.toISOString().split('T')[0];
  };

  /**
   * Get enhanced status color configuration
   * @param {string} status - Booking status
   * @returns {Object} Status styling configuration
   */
  const getStatusColor = (status) => {
    const colors = {
      pending: {
        bg: 'bg-amber-100',
        border: 'border-amber-400',
        text: 'text-amber-800',
        dot: 'bg-amber-400'
      },
      confirmed: {
        bg: 'bg-blue-100',
        border: 'border-blue-400',
        text: 'text-blue-800',
        dot: 'bg-blue-400'
      },
      approved: {
        bg: 'bg-emerald-100',
        border: 'border-emerald-400',
        text: 'text-emerald-800',
        dot: 'bg-emerald-400'
      },
      in_progress: {
        bg: 'bg-purple-100',
        border: 'border-purple-400',
        text: 'text-purple-800',
        dot: 'bg-purple-400'
      },
      completed: {
        bg: 'bg-green-100',
        border: 'border-green-400',
        text: 'text-green-800',
        dot: 'bg-green-400'
      },
      cancelled: {
        bg: 'bg-red-100',
        border: 'border-red-400',
        text: 'text-red-800',
        dot: 'bg-red-400'
      },
      rejected: {
        bg: 'bg-gray-100',
        border: 'border-gray-400',
        text: 'text-gray-800',
        dot: 'bg-gray-400'
      }
    };
    return colors[status] || colors['pending'];
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleDateClick = (day) => {
    if (day.month !== 'current') return;
    setSelectedDate(day.fullDate);
    if (onDateClick) {
      onDateClick(day.fullDate, day.bookings);
    }
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date) => {
    if (!selectedDate) return false;
    return date.toDateString() === selectedDate.toDateString();
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      {/* Enhanced Calendar Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <CalendarIcon className="w-7 h-7 text-orange-500" />
            {userRole === 'tourist' ? 'My Booking Calendar' : 'Provider Booking Calendar'}
          </h2>
          <p className="text-gray-600 text-sm mt-1">
            {userRole === 'tourist' 
              ? 'View all your bookings and travel plans'
              : 'Manage your service bookings and schedule'
            }
          </p>
        </div>
        
        {/* Calendar Controls */}
        <div className="flex items-center gap-3">
          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <FunnelIcon className="w-4 h-4 text-gray-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="approved">Approved</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          
          {/* Refresh Button */}
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshIcon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
        </div>
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeftIcon className="w-5 h-5 text-gray-600" />
          </button>
          <h3 className="text-xl font-semibold text-gray-900 min-w-[180px] text-center">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          <button
            onClick={handleNextMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRightIcon className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        <button
          onClick={handleToday}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
        >
          Today
        </button>
      </div>

      {/* Enhanced Legend */}
      <div className="flex flex-wrap gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-full bg-amber-400"></div>
          <span className="text-gray-700 font-medium">Pending</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-full bg-blue-400"></div>
          <span className="text-gray-700 font-medium">Confirmed</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
          <span className="text-gray-700 font-medium">Approved</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-full bg-purple-400"></div>
          <span className="text-gray-700 font-medium">In Progress</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-full bg-green-400"></div>
          <span className="text-gray-700 font-medium">Completed</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-full bg-red-400"></div>
          <span className="text-gray-700 font-medium">Cancelled</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Week day headers */}
        {weekDays.map((day) => (
          <div key={day} className="text-center py-2 text-sm font-semibold text-gray-600">
            {day}
          </div>
        ))}

        {/* Calendar days */}
        {calendarDays.map((day, index) => (
          <div
            key={index}
            onClick={() => handleDateClick(day)}
            className={`
              min-h-[80px] p-2 border rounded-lg cursor-pointer transition-all relative
              ${day.month !== 'current' 
                ? 'bg-gray-50 text-gray-400' 
                : 'bg-white hover:bg-gray-50'
              }
              ${isToday(day.fullDate) 
                ? 'ring-2 ring-orange-500' 
                : 'border-gray-200'
              }
              ${isSelected(day.fullDate) 
                ? 'bg-orange-50 border-orange-300' 
                : ''
              }
              ${day.hasBookings && day.month === 'current'
                ? 'hover:shadow-md'
                : ''
              }
            `}
          >
            <div className={`
              text-sm font-semibold mb-1
              ${isToday(day.fullDate) 
                ? 'text-orange-600' 
                : day.month !== 'current'
                ? 'text-gray-400'
                : 'text-gray-900'
              }
            `}>
              {day.date}
            </div>

            {/* Enhanced Booking Indicators */}
            {day.hasBookings && day.month === 'current' && (
              <div className="space-y-1">
                {/* Status Dots */}
                <div className="flex items-center gap-1 mb-1">
                  {day.bookingStats.pending > 0 && (
                    <div className="w-2 h-2 rounded-full bg-amber-400" title={`${day.bookingStats.pending} pending`}></div>
                  )}
                  {day.bookingStats.confirmed > 0 && (
                    <div className="w-2 h-2 rounded-full bg-blue-400" title={`${day.bookingStats.confirmed} confirmed`}></div>
                  )}
                  {day.bookingStats.completed > 0 && (
                    <div className="w-2 h-2 rounded-full bg-green-400" title={`${day.bookingStats.completed} completed`}></div>
                  )}
                  {day.bookingStats.cancelled > 0 && (
                    <div className="w-2 h-2 rounded-full bg-red-400" title={`${day.bookingStats.cancelled} cancelled`}></div>
                  )}
                </div>
                
                {/* Booking Preview Cards */}
                {day.bookings.slice(0, 2).map((booking, idx) => {
                  const statusConfig = getStatusColor(booking.status);
                  return (
                    <div
                      key={idx}
                      className={`
                        text-xs px-2 py-1 rounded-md border-l-3 truncate transition-all hover:shadow-sm
                        ${statusConfig.bg} ${statusConfig.border} ${statusConfig.text}
                      `}
                      title={`${booking.booking_number || booking.order_number || 'Booking'} - ${booking.status}`}
                    >
                      <div className="font-medium">
                        {booking.booking_number?.slice(-4) || booking.order_number?.slice(-4) || '••••'}
                      </div>
                      {booking.provider_type && (
                        <div className="text-xs opacity-75">
                          {booking.provider_type.replace('_', ' ')}
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {day.bookings.length > 2 && (
                  <div className="text-xs text-center py-1 bg-gray-100 text-gray-600 rounded font-medium">
                    +{day.bookings.length - 2} more
                  </div>
                )}
              </div>
            )}

            {/* Enhanced Booking Count Badge */}
            {day.hasBookings && day.month === 'current' && day.bookings.length > 0 && (
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg border-2 border-white">
                {day.bookings.length}
              </div>
            )}
          </div>
        ))}
      </div>

          {/* Enhanced Selected Date Details */}
      {selectedDate && (
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-xl font-bold text-gray-900">
              Bookings for {selectedDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </h4>
            <button
              onClick={() => setSelectedDate(null)}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              ✕
            </button>
          </div>
          
          {calendarDays.find(d => d.fullDate?.toDateString() === selectedDate.toDateString())?.bookings?.length > 0 ? (
            <div className="grid gap-4">
              {calendarDays
                .find(d => d.fullDate?.toDateString() === selectedDate.toDateString())
                ?.bookings.map((booking, idx) => {
                  const statusConfig = getStatusColor(booking.status);
                  return (
                    <div
                      key={idx}
                      className={`
                        p-6 rounded-xl border-l-4 shadow-sm hover:shadow-md transition-all
                        ${statusConfig.bg} ${statusConfig.border}
                      `}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          {/* Booking Header */}
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md">
                              <span className="text-2xl">
                                {booking.provider_type === 'hotel_manager' && '🏨'}
                                {booking.provider_type === 'food_provider' && '🍽️'}
                                {booking.provider_type === 'tour_guide' && '🗺️'}
                                {booking.provider_type === 'event_manager' && '🎪'}
                                {!booking.provider_type && '📅'}
                              </span>
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 text-lg">
                                {booking.service_name || booking.package_name || booking.event_name || 'Booking'}
                              </p>
                              <p className="text-sm text-gray-600">
                                ID: {booking.booking_number || booking.order_number || booking._id?.slice(-8)}
                              </p>
                              {booking.provider_id?.name && (
                                <p className="text-sm font-medium text-gray-700">
                                  Provider: {booking.provider_id.name}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          {/* Booking Details Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            {booking.start_time && (
                              <div className="flex items-center gap-2 text-gray-700">
                                <ClockIcon className="w-5 h-5 text-blue-500" />
                                <div>
                                  <div className="text-xs text-gray-500">Time</div>
                                  <div className="font-medium">{booking.start_time}</div>
                                </div>
                              </div>
                            )}
                            
                            {booking.number_of_people && (
                              <div className="flex items-center gap-2 text-gray-700">
                                <UserGroupIcon className="w-5 h-5 text-green-500" />
                                <div>
                                  <div className="text-xs text-gray-500">Guests</div>
                                  <div className="font-medium">{booking.number_of_people} people</div>
                                </div>
                              </div>
                            )}
                            
                            {booking.location && (
                              <div className="flex items-center gap-2 text-gray-700">
                                <MapPinIcon className="w-5 h-5 text-purple-500" />
                                <div>
                                  <div className="text-xs text-gray-500">Location</div>
                                  <div className="font-medium truncate">{booking.location}</div>
                                </div>
                              </div>
                            )}
                            
                            {(booking.final_price || booking.estimated_price || booking.total_amount) && (
                              <div className="flex items-center gap-2 text-gray-700">
                                <CurrencyDollarIcon className="w-5 h-5 text-orange-500" />
                                <div>
                                  <div className="text-xs text-gray-500">Amount</div>
                                  <div className="font-bold text-orange-600">
                                    ${(booking.final_price || booking.estimated_price || booking.total_amount || 0).toFixed(2)}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                          
                          {/* Special Requests */}
                          {booking.special_requests && (
                            <div className="bg-white rounded-lg p-3 mb-3">
                              <div className="text-xs text-gray-500 mb-1">Special Requests</div>
                              <div className="text-sm text-gray-700">{booking.special_requests}</div>
                            </div>
                          )}
                        </div>
                        
                        {/* Status and Actions */}
                        <div className="flex flex-col items-end gap-3">
                          <span className={`
                            px-4 py-2 rounded-full text-sm font-semibold
                            ${statusConfig.bg} ${statusConfig.text} border ${statusConfig.border}
                          `}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                          
                          <button
                            onClick={() => onDateClick && onDateClick(selectedDate, [booking])}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-600 bg-white rounded-lg hover:bg-gray-50 border border-gray-200 transition-colors"
                          >
                            <EyeIcon className="w-4 h-4" />
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <CalendarIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Bookings Found</h3>
              <p className="text-gray-600">
                {statusFilter === 'all' 
                  ? 'No bookings scheduled for this date.' 
                  : `No ${statusFilter} bookings found for this date.`}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BookingCalendar;
