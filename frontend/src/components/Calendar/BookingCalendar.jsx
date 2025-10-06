import React, { useState, useEffect } from 'react';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CalendarIcon,
  ClockIcon,
  UserGroupIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';

/**
 * BookingCalendar
 *
 * Generic monthly calendar with booking markers.
 *
 * Props:
 * - bookings: array of bookings from any module
 * - onDateClick(date, bookingsForDate): callback when a calendar day is selected
 * - userRole: who is viewing (affects labels only)
 */
const BookingCalendar = ({ bookings, onDateClick, userRole }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [calendarDays, setCalendarDays] = useState([]);

  useEffect(() => {
    generateCalendar();
  }, [currentDate, bookings]);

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
      const dayBookings = bookings.filter(booking => {
        const bookingDate = getBookingDate(booking);
        return bookingDate === dateStr;
      });
      
      days.push({
        date: i,
        month: 'current',
        fullDate: fullDate,
        bookings: dayBookings,
        hasBookings: dayBookings.length > 0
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

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 border-yellow-400',
      confirmed: 'bg-blue-100 border-blue-400',
      in_progress: 'bg-purple-100 border-purple-400',
      completed: 'bg-green-100 border-green-400',
      cancelled: 'bg-red-100 border-red-400',
      rejected: 'bg-gray-100 border-gray-400'
    };
    return colors[status] || 'bg-gray-100 border-gray-400';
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
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <CalendarIcon className="w-7 h-7 text-orange-500" />
          {userRole === 'tourist' ? 'My Booking Calendar' : 'Provider Booking Calendar'}
        </h2>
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

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-4 pb-4 border-b">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-4 h-4 rounded bg-yellow-100 border-2 border-yellow-400"></div>
          <span className="text-gray-600">Pending</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-4 h-4 rounded bg-blue-100 border-2 border-blue-400"></div>
          <span className="text-gray-600">Confirmed</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-4 h-4 rounded bg-purple-100 border-2 border-purple-400"></div>
          <span className="text-gray-600">In Progress</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-4 h-4 rounded bg-green-100 border-2 border-green-400"></div>
          <span className="text-gray-600">Completed</span>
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

            {/* Booking indicators */}
            {day.hasBookings && day.month === 'current' && (
              <div className="space-y-1">
                {day.bookings.slice(0, 2).map((booking, idx) => (
                  <div
                    key={idx}
                    className={`
                      text-xs px-1 py-0.5 rounded border-l-2 truncate
                      ${getStatusColor(booking.status)}
                    `}
                    title={`${booking.booking_number || booking.order_number || 'Booking'} - ${booking.status}`}
                  >
                    {booking.booking_number?.slice(-6) || booking.order_number?.slice(-6) || '•••'}
                  </div>
                ))}
                {day.bookings.length > 2 && (
                  <div className="text-xs text-gray-500 font-medium">
                    +{day.bookings.length - 2} more
                  </div>
                )}
              </div>
            )}

            {/* Booking count badge */}
            {day.hasBookings && day.month === 'current' && day.bookings.length > 0 && (
              <div className="absolute top-1 right-1 w-5 h-5 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {day.bookings.length}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Selected Date Details */}
      {selectedDate && (
        <div className="mt-6 pt-6 border-t">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">
            Bookings for {selectedDate.toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </h4>
          {calendarDays.find(d => d.fullDate?.toDateString() === selectedDate.toDateString())?.bookings?.length > 0 ? (
            <div className="space-y-3">
              {calendarDays
                .find(d => d.fullDate?.toDateString() === selectedDate.toDateString())
                ?.bookings.map((booking, idx) => (
                  <div
                    key={idx}
                    className={`
                      p-4 rounded-lg border-l-4
                      ${booking.status === 'confirmed' ? 'border-blue-500 bg-blue-50' : ''}
                      ${booking.status === 'pending' ? 'border-yellow-500 bg-yellow-50' : ''}
                      ${booking.status === 'completed' ? 'border-green-500 bg-green-50' : ''}
                      ${booking.status === 'cancelled' ? 'border-red-500 bg-red-50' : ''}
                    `}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">{booking.icon || '📅'}</span>
                          <div>
                            <p className="font-semibold text-gray-900">
                              {booking.label || booking.bookingType || 'Booking'}
                            </p>
                            <p className="text-sm text-gray-600">
                              ID: {booking.booking_number || booking.order_number || booking._id?.slice(-8)}
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          {booking.service_time && (
                            <div className="flex items-center gap-2 text-gray-600">
                              <ClockIcon className="w-4 h-4" />
                              <span>{booking.service_time}</span>
                            </div>
                          )}
                          {booking.number_of_people && (
                            <div className="flex items-center gap-2 text-gray-600">
                              <UserGroupIcon className="w-4 h-4" />
                              <span>{booking.number_of_people} people</span>
                            </div>
                          )}
                          {booking.location && (
                            <div className="flex items-center gap-2 text-gray-600">
                              <MapPinIcon className="w-4 h-4" />
                              <span className="truncate">{booking.location}</span>
                            </div>
                          )}
                          {booking.total_amount && (
                            <div className="text-orange-600 font-semibold">
                              ${booking.total_amount.toFixed(2)}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className={`
                        px-3 py-1 rounded-full text-xs font-semibold
                        ${booking.status === 'confirmed' ? 'bg-blue-100 text-blue-800' : ''}
                        ${booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                        ${booking.status === 'completed' ? 'bg-green-100 text-green-800' : ''}
                        ${booking.status === 'cancelled' ? 'bg-red-100 text-red-800' : ''}
                      `}>
                        {booking.status}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <CalendarIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No bookings on this date</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BookingCalendar;
