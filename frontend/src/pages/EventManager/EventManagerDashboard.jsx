import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { eventBookingAPI } from '../../services/api';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import GalleryManager from '../../components/Provider/GalleryManager';
import EventMap from '../../components/EventManager/EventMap';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  QrCodeIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';

const EventManagerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showBookingDetails, setShowBookingDetails] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [showTicketDetails, setShowTicketDetails] = useState(false);
  const [selectedTicketDetails, setSelectedTicketDetails] = useState(null);

  // Image upload state
  const [imageUpload, setImageUpload] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);

  // Ticket form data state
  const [ticketFormData, setTicketFormData] = useState({
    ticket_name: '',
    ticket_type: 'general',
    description: '',
    price: '',
    quantity: '',
    available_from: '',
    available_until: '',
    benefits: '',
    restrictions: '',
    is_active: true,
    max_per_booking: 10,
    min_per_booking: 1
  });

  // Event form data state
  const [eventFormData, setEventFormData] = useState({
    title: '',
    description: '',
    event_type: '',
    location: '',
    venue_name: '',
    event_date: '',
    start_time: '',
    end_time: '',
    duration_hours: '',
    capacity: '',
    price: '',
    image_url: '',
    is_active: true,
    requirements: '',
    age_restrictions: '',
    is_virtual: false,
    virtual_event_link: '',
    registration_deadline: '',
    cancellation_policy: ''
  });

  // Stats
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    totalRevenue: 0
  });

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings();
    } else if (activeTab === 'events') {
      fetchEvents();
    } else if (activeTab === 'tickets' && selectedEventId) {
      fetchTickets();
    }
  }, [activeTab, selectedStatus, selectedEventId]);

  // Debug modal state changes
  useEffect(() => {
    console.log('Modal state changed:', { showBookingDetails, selectedBooking: selectedBooking?._id });
  }, [showBookingDetails, selectedBooking]);

  const fetchTickets = async () => {
    if (!selectedEventId) return;

    try {
      setLoading(true);
      const response = await api.get(`/event-manager/tickets/event/${selectedEventId}`);
      if (response.success) {
        setTickets(response.data.tickets || []);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
      toast.error('Failed to fetch tickets');
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};
      const response = await eventBookingAPI.getManagerBookings(params);

      if (response.success) {
        setBookings(response.data.bookings);
        calculateStats(response.data.bookings);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await api.get('/events/my/events');
      if (response.success) {
        // Filter out cancelled/deleted events
        const activeEvents = (response.data.events || []).filter(event =>
          event.status !== 'cancelled' && event.is_active !== false
        );
        setEvents(activeEvents);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (bookingsList) => {
    const stats = {
      totalBookings: bookingsList.length,
      pendingBookings: bookingsList.filter(b => b.status === 'pending').length,
      confirmedBookings: bookingsList.filter(b => b.status === 'confirmed').length,
      totalRevenue: bookingsList
        .filter(b => b.status === 'confirmed' || b.status === 'completed')
        .reduce((sum, b) => sum + (b.total_amount || 0), 0)
    };
    setStats(stats);
  };

  const handleImageUpload = async (file) => {
    if (!file) return '';

    const formData = new FormData();
    formData.append('service_image', file);

    try {
      setImageUploading(true);

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8085';
      const token = localStorage.getItem('auth_token');

      const response = await fetch(`${API_URL}/upload/image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          toast.success('Image uploaded successfully!');
          return data.data.imageUrl;
        }
      }

      toast.error('Failed to upload image');
      return '';
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
      return '';
    } finally {
      setImageUploading(false);
    }
  };

  // Ticket Management Functions
  const handleViewTicket = async (ticketId) => {
    try {
      const response = await api.get(`/event-manager/tickets/${ticketId}/view`);
      if (response.success) {
        setSelectedTicketDetails(response.data);
        setShowTicketDetails(true);
      }
    } catch (error) {
      console.error('Error viewing ticket:', error);
      toast.error('Failed to load ticket details');
    }
  };

  const handleCreateTicket = () => {
    setSelectedTicket(null);
    setTicketFormData({
      ticket_name: '',
      ticket_type: 'general',
      description: '',
      price: '',
      quantity: '',
      available_from: '',
      available_until: '',
      benefits: '',
      restrictions: '',
      is_active: true,
      max_per_booking: 10,
      min_per_booking: 1
    });
    setShowTicketForm(true);
  };

  const handleEditTicket = (ticket) => {
    setSelectedTicket(ticket);
    setTicketFormData({
      ticket_name: ticket.ticket_name || '',
      ticket_type: ticket.ticket_type || 'general',
      description: ticket.description || '',
      price: ticket.price || '',
      quantity: ticket.quantity || '',
      available_from: ticket.available_from ? new Date(ticket.available_from).toISOString().split('T')[0] : '',
      available_until: ticket.available_until ? new Date(ticket.available_until).toISOString().split('T')[0] : '',
      benefits: Array.isArray(ticket.benefits) ? ticket.benefits.join(', ') : (ticket.benefits || ''),
      restrictions: Array.isArray(ticket.restrictions) ? ticket.restrictions.join(', ') : (ticket.restrictions || ''),
      is_active: ticket.is_active !== undefined ? ticket.is_active : true,
      max_per_booking: ticket.max_per_booking || 10,
      min_per_booking: ticket.min_per_booking || 1
    });
    setShowTicketForm(true);
  };

  const handleDeleteTicket = async (ticketId) => {
    if (!confirm('Are you sure you want to delete this ticket?')) return;

    try {
      const response = await api.delete(`/event-manager/tickets/${ticketId}`);
      if (response.success) {
        toast.success('Ticket deleted successfully!');
        fetchTickets();
      }
    } catch (error) {
      console.error('Error deleting ticket:', error);
      toast.error('Failed to delete ticket');
    }
  };

  const handleSaveTicket = async (formData) => {
    try {
      setLoading(true);

      const ticketData = {
        ...formData,
        event_id: selectedEventId,
        price: parseFloat(formData.price) || 0,
        quantity: parseInt(formData.quantity) || 0,
        max_per_booking: parseInt(formData.max_per_booking) || 10,
        min_per_booking: parseInt(formData.min_per_booking) || 1,
        benefits: formData.benefits ? formData.benefits.split(',').map(b => b.trim()).filter(b => b) : [],
        restrictions: formData.restrictions ? formData.restrictions.split(',').map(r => r.trim()).filter(r => r) : []
      };

      let response;
      if (selectedTicket) {
        response = await api.put(`/event-manager/tickets/${selectedTicket._id}`, ticketData);
      } else {
        response = await api.post('/event-manager/tickets/', ticketData);
      }

      if (response.success) {
        toast.success(`Ticket ${selectedTicket ? 'updated' : 'created'} successfully!`);
        setShowTicketForm(false);
        fetchTickets();
      }
    } catch (error) {
      console.error('Error saving ticket:', error);
      toast.error('Failed to save ticket');
    } finally {
      setLoading(false);
    }
  };

  const toggleTicketAvailability = async (ticketId) => {
    try {
      const response = await api.patch(`/event-manager/tickets/${ticketId}/toggle-availability`);
      if (response.success) {
        toast.success('Ticket availability updated!');
        fetchTickets();
      }
    } catch (error) {
      console.error('Error toggling ticket availability:', error);
      toast.error('Failed to update ticket availability');
    }
  };

  const handleTicketsClick = (eventId) => {
    setSelectedEventId(eventId);
    setActiveTab('tickets');
  };

  // Booking Management Functions
  const handleAcceptBooking = async (bookingId) => {
    const booking = bookings.find(b => b._id === bookingId);
    if (!booking) return;

    const confirmMessage = `Accept booking for ${booking.contact_name}?\n\nEvent: ${booking.event_id?.title || 'N/A'}\nTickets: ${booking.number_of_tickets}\nAmount: $${booking.total_amount?.toFixed(2) || '0.00'}`;

    if (!confirm(confirmMessage)) return;

    try {
      setLoading(true);
      const response = await eventBookingAPI.updateStatus(bookingId, {
        status: 'confirmed',
        manager_response: 'Your booking has been confirmed! We look forward to seeing you at the event. Please arrive 15 minutes before the event starts.'
      });

      if (response.success) {
        toast.success(`Booking accepted for ${booking.contact_name}!`);
        fetchBookings();
      } else {
        toast.error(response.message || 'Failed to accept booking');
      }
    } catch (error) {
      console.error('Error accepting booking:', error);
      toast.error('Failed to accept booking');
    } finally {
      setLoading(false);
    }
  };

  const handleRejectBooking = async (bookingId) => {
    const booking = bookings.find(b => b._id === bookingId);
    if (!booking) return;

    const reason = prompt(`Please enter reason for rejecting ${booking.contact_name}'s booking:\n\nEvent: ${booking.event_id?.title || 'N/A'}\nTickets: ${booking.number_of_tickets}\nAmount: $${booking.total_amount?.toFixed(2) || '0.00'}`);

    if (!reason || reason.trim() === '') {
      toast.error('Rejection reason is required');
      return;
    }

    try {
      setLoading(true);
      const response = await eventBookingAPI.updateStatus(bookingId, {
        status: 'rejected',
        manager_response: `Booking rejected: ${reason.trim()}`
      });

      if (response.success) {
        toast.success(`Booking rejected for ${booking.contact_name}`);
        fetchBookings();
      } else {
        toast.error(response.message || 'Failed to reject booking');
      }
    } catch (error) {
      console.error('Error rejecting booking:', error);
      toast.error('Failed to reject booking');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (bookingId) => {
    if (!confirm('Check in this attendee?')) return;

    try {
      const response = await eventBookingAPI.checkIn(bookingId);

      if (response.success) {
        toast.success('Attendee checked in successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error checking in:', error);
      toast.error('Failed to check in attendee');
    }
  };

  const viewBookingDetails = async (bookingId) => {
    try {
      console.log('Fetching booking details for ID:', bookingId);
      const response = await eventBookingAPI.getBookingDetails(bookingId);
      console.log('Booking details response:', response);

      if (response.success) {
        setSelectedBooking(response.data.booking);
        setShowBookingDetails(true);
        console.log('Booking details modal opened');
      } else {
        console.error('API response not successful:', response);
        toast.error(response.message || 'Failed to load booking details');
      }
    } catch (error) {
      console.error('Error fetching booking details:', error);
      toast.error('Failed to load booking details');
    }
  };

  // Event Management Functions
  const handleCreateEvent = () => {
    setSelectedEvent(null);
    setEventFormData({
      title: '',
      description: '',
      event_type: '',
      location: '',
      venue_name: '',
      event_date: '',
      start_time: '',
      end_time: '',
      duration_hours: '',
      capacity: '',
      price: '',
      image_url: '',
      is_active: true,
      requirements: '',
      age_restrictions: '',
      is_virtual: false,
      virtual_event_link: '',
      registration_deadline: '',
      cancellation_policy: ''
    });
    setShowEventForm(true);
  };

  const handleEditEvent = (event) => {
    setSelectedEvent(event);

    let eventDate = '';
    let eventTime = '';

    if (event.event_date) {
      try {
        const date = new Date(event.event_date);
        if (!isNaN(date.getTime())) {
          eventDate = date.toISOString().split('T')[0];
          const hours = date.getHours().toString().padStart(2, '0');
          const minutes = date.getMinutes().toString().padStart(2, '0');
          eventTime = `${hours}:${minutes}`;
        }
      } catch (error) {
        console.error("Error parsing date:", error);
      }
    }

    let registrationDeadline = '';
    if (event.registration_deadline) {
      try {
        const date = new Date(event.registration_deadline);
        if (!isNaN(date.getTime())) {
          registrationDeadline = date.toISOString().split('T')[0];
        }
      } catch (error) {
        console.error("Error parsing registration deadline:", error);
      }
    }

    setEventFormData({
      title: event.title || '',
      description: event.description || '',
      event_type: event.event_type || '',
      location: event.location || '',
      venue_name: event.venue_name || '',
      event_date: eventDate,
      start_time: event.start_time || eventTime,
      end_time: event.end_time || '',
      duration_hours: event.duration ? Math.floor(event.duration / 60) : '',
      capacity: event.capacity || '',
      price: event.ticket_price || event.price || '',
      image_url: event.cover_image || event.image_url || '',
      is_active: event.is_active !== undefined ? event.is_active : (event.status === 'published'),
      requirements: event.requirements || '',
      age_restrictions: event.age_restrictions || '',
      is_virtual: event.is_virtual || false,
      virtual_event_link: event.virtual_event_link || '',
      registration_deadline: registrationDeadline,
      cancellation_policy: event.cancellation_policy || ''
    });

    setShowEventForm(true);
  };

  const handleDeleteEvent = async (eventId) => {
    const event = events.find(e => e._id === eventId);
    const confirmMessage = event
      ? `Are you sure you want to delete "${event.title}"?\n\nThis will cancel the event and any pending bookings.`
      : 'Are you sure you want to delete this event?';

    if (!confirm(confirmMessage)) return;

    try {
      console.log('Attempting to delete event with ID:', eventId);
      const response = await api.delete(`/events/${eventId}`);
      console.log('Delete event response:', response);

      if (response.success) {
        toast.success(response.message || 'Event deleted successfully!');
        fetchEvents();
      } else {
        console.error('Delete failed:', response.message);
        toast.error(response.message || 'Failed to delete event');
      }
    } catch (error) {
      console.error('Error deleting event:', error);
      toast.error(error.response?.data?.message || 'Failed to delete event');
    }
  };

  const handleSaveEvent = async (formData) => {
    try {
      setLoading(true);

      const eventData = {
        title: formData.title,
        description: formData.description,
        event_type: formData.event_type,
        location: formData.location,
        venue_name: formData.venue_name,
        event_date: formData.event_date,
        start_time: formData.start_time,
        end_time: formData.end_time,
        duration_hours: parseInt(formData.duration_hours) || 0,
        capacity: parseInt(formData.capacity) || 1,
        price: parseFloat(formData.price) || 0,
        image_url: formData.image_url,
        is_active: formData.is_active,
        requirements: formData.requirements,
        age_restrictions: formData.age_restrictions,
        is_virtual: formData.is_virtual,
        virtual_event_link: formData.virtual_event_link,
        registration_deadline: formData.registration_deadline,
        cancellation_policy: formData.cancellation_policy
      };

      let response;
      if (selectedEvent) {
        response = await api.put(`/events/${selectedEvent._id}`, eventData);
      } else {
        response = await api.post('/events/', eventData);
      }

      if (response.success) {
        toast.success(`Event ${selectedEvent ? 'updated' : 'created'} successfully!`);
        setShowEventForm(false);
        fetchEvents();
        setSelectedEvent(null);
      } else {
        toast.error(response.message || 'Failed to save event');
      }
    } catch (error) {
      console.error('Error saving event:', error);
      toast.error(error.message || 'Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  // Utility Functions
  const filteredBookings = bookings.filter(booking =>
    booking.tourist_id?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.booking_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.contact_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEvents = events.filter(event =>
    event.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.event_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadgeClass = (status) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
    switch (status) {
      case 'pending':
        return `${baseClass} bg-yellow-100 text-yellow-800`;
      case 'confirmed':
        return `${baseClass} bg-green-100 text-green-800`;
      case 'checked_in':
        return `${baseClass} bg-purple-100 text-purple-800`;
      case 'completed':
        return `${baseClass} bg-blue-100 text-blue-800`;
      case 'cancelled':
      case 'rejected':
        return `${baseClass} bg-red-100 text-red-800`;
      default:
        return `${baseClass} bg-gray-100 text-gray-800`;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const downloadReport = async (reportType, format = 'pdf') => {
    try {
      const params = {
        start_date: '2024-01-01',
        end_date: new Date().toISOString().split('T')[0]
      };

      await api.reports.downloadEventManagerReportPDF(params);
    } catch (error) {
      console.error('Error downloading report:', error);
      toast.error('Failed to download report');
    }
  };

  const downloadTicketList = async (eventId) => {
    try {
      await api.reports.exportEventTicketOrders(eventId, 'pdf');
    } catch (error) {
      console.error('Error downloading ticket list:', error);
      toast.error('Failed to download ticket list');
    }
  };

  // MAIN JSX RETURN - Copy this after Part 1
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Event Manager Dashboard</h1>
        <p className="text-gray-600">Manage your events and bookings</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalBookings}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.pendingBookings}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Confirmed</p>
              <p className="text-3xl font-bold text-green-600">{stats.confirmedBookings}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircleIcon className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-orange-600">${stats.totalRevenue.toFixed(2)}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('bookings')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'bookings'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              Bookings
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'events'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              Manage Events
            </button>
            <button
              onClick={() => setActiveTab('tickets')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'tickets'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              Tickets
            </button>
            <button
              onClick={() => setActiveTab('map')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'map'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              Event Map
            </button>
            <button
              onClick={() => setActiveTab('gallery')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'gallery'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              <PhotoIcon className="w-4 h-4 inline mr-2" />
              Gallery
            </button>
          </nav>
        </div>
      </div>

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          {/* Search and Filters */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, booking number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              {/* Report Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => downloadReport('bookings')}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                >
                  📊 Booking Report
                </button>
                <button
                  onClick={() => downloadReport('income')}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2"
                >
                  💰 Income Report
                </button>
              </div>

              {/* Status Filter */}
              <div className="flex gap-2 overflow-x-auto">
                {['all', 'pending', 'confirmed', 'checked_in', 'completed', 'cancelled'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setSelectedStatus(status)}
                    className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${selectedStatus === status
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bookings Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Event</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tickets</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                          No bookings found
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((booking) => (
                        <tr key={booking._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {booking.booking_number}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {booking.tourist_id?.name || booking.contact_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {booking.tourist_id?.email || booking.contact_email}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {booking.event_id?.title || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {booking.number_of_tickets} × {booking.ticket_type}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                            ${booking.total_amount?.toFixed(2) || '0.00'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={getStatusBadgeClass(booking.status)}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => viewBookingDetails(booking._id)}
                                className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                                title="View Details"
                              >
                                <EyeIcon className="w-5 h-5" />
                              </button>
                              {booking.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => handleAcceptBooking(booking._id)}
                                    className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-lg"
                                    title="Accept"
                                  >
                                    <CheckCircleIcon className="w-5 h-5" />
                                  </button>
                                  <button
                                    onClick={() => handleRejectBooking(booking._id)}
                                    className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                                    title="Reject"
                                  >
                                    <XCircleIcon className="w-5 h-5" />
                                  </button>
                                </>
                              )}
                              {booking.status === 'confirmed' && (
                                <button
                                  onClick={() => handleCheckIn(booking._id)}
                                  className="text-purple-600 hover:text-purple-800 p-2 hover:bg-purple-50 rounded-lg"
                                  title="Check In"
                                >
                                  <QrCodeIcon className="w-5 h-5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Events Tab */}
      {activeTab === 'events' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">Manage Events</h2>
            <button
              onClick={handleCreateEvent}
              className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              <PlusIcon className="w-5 h-5" />
              Create Event
            </button>
          </div>

          {/* Search Bar */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search events by title, location, or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : events.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <div className="mb-4">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0h6m-6 0l-2 2m8-2l2 2m-2-2v12a2 2 0 01-2 2H10a2 2 0 01-2-2V9" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No events yet</h3>
                <p className="text-gray-500 mb-4">Create your first event to start managing bookings</p>
                <button
                  onClick={handleCreateEvent}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                >
                  Create Event
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                {filteredEvents.map((event) => (
                  <div key={event._id} className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                    {event.cover_image && (
                      <img
                        src={event.cover_image}
                        alt={event.title}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${event.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                          {event.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      <p className="text-gray-600 text-sm mb-2">{event.location}</p>
                      <p className="text-gray-500 text-sm mb-3 line-clamp-2">{event.description}</p>

                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm text-gray-500">
                          {formatDate(event.event_date)}
                        </span>
                        <span className="text-lg font-bold text-orange-600">
                          ${event.ticket_price || 0}
                        </span>
                      </div>

                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm text-gray-500">
                          {event.sold_tickets || 0}/{event.capacity} registered
                        </span>
                        <span className="text-sm text-gray-500 capitalize">
                          {event.event_type}
                        </span>
                      </div>

                      <div className="flex gap-2 mb-3">
                        <button
                          onClick={() => handleEditEvent(event)}
                          className="flex-1 px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 flex items-center justify-center gap-1"
                        >
                          <PencilIcon className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleTicketsClick(event._id)}
                          className="flex-1 px-3 py-2 bg-purple-500 text-white text-sm rounded-lg hover:bg-purple-600 flex items-center justify-center gap-1"
                        >
                          🎫 Tickets
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(event._id)}
                          className="px-3 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 flex items-center justify-center"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tickets Tab */}
      {activeTab === 'tickets' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Manage Tickets</h2>
              {selectedEventId && (
                <p className="text-gray-600">
                  Event: {events.find(e => e._id === selectedEventId)?.title || 'Selected Event'}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('events')}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Back to Events
              </button>
              {selectedEventId && (
                <button
                  onClick={handleCreateTicket}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                >
                  <PlusIcon className="w-5 h-5" />
                  Create Ticket
                </button>
              )}
            </div>
          </div>

          {!selectedEventId ? (
            <div className="bg-white rounded-xl shadow-sm p-8 text-center">
              <p className="text-gray-500 mb-4">Please select an event to manage tickets</p>
              <button
                onClick={() => setActiveTab('events')}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
              >
                Go to Events
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              {loading ? (
                <div className="flex items-center justify-center p-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                </div>
              ) : tickets.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <div className="mb-4">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No tickets yet</h3>
                  <p className="text-gray-500 mb-4">Create your first ticket for this event</p>
                  <button
                    onClick={handleCreateTicket}
                    className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                  >
                    Create Ticket
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ticket Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sold</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Available</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {tickets.map((ticket) => (
                        <tr key={ticket._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{ticket.ticket_name}</div>
                            {ticket.description && (
                              <div className="text-sm text-gray-500 truncate max-w-xs">{ticket.description}</div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 capitalize">
                              {ticket.ticket_type.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                            ${ticket.price?.toFixed(2) || '0.00'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {ticket.quantity}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {ticket.sold_count || 0}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {ticket.available_quantity || (ticket.quantity - (ticket.sold_count || 0))}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => toggleTicketAvailability(ticket._id)}
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${ticket.is_active
                                ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                : 'bg-red-100 text-red-800 hover:bg-red-200'
                                }`}
                            >
                              {ticket.is_active ? 'Active' : 'Inactive'}
                            </button>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleViewTicket(ticket._id)}
                                className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-lg"
                                title="View Ticket"
                              >
                                <EyeIcon className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleEditTicket(ticket)}
                                className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                                title="Edit Ticket"
                              >
                                <PencilIcon className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleDeleteTicket(ticket._id)}
                                className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                                title="Delete Ticket"
                              >
                                <TrashIcon className="w-5 h-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Map Tab */}
      {activeTab === 'map' && (
        <EventMap
          events={events}
          onEventSelect={(event) => {
            // Set selected event and switch to events tab to show details
            setSelectedEvent(event);
            setActiveTab('events');
            toast.success(`Selected event: ${event.title}`);
          }}
        />
      )}

      {/* Gallery Tab */}
      {activeTab === 'gallery' && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <GalleryManager />
        </div>
      )}

      {/* Booking Details Modal */}
      {showBookingDetails && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Booking Details</h2>
              <button
                onClick={() => setShowBookingDetails(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              {/* Booking Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Booking Number</label>
                  <p className="text-lg font-semibold text-gray-900">{selectedBooking.booking_number}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <p><span className={getStatusBadgeClass(selectedBooking.status)}>{selectedBooking.status}</span></p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Booking Date</label>
                  <p className="text-gray-900">{new Date(selectedBooking.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Payment Status</label>
                  <p className="text-gray-900">{selectedBooking.payment_status || 'Pending'}</p>
                </div>
              </div>

              {/* Event Information */}
              {selectedBooking.event_id && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Event Information</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500">Event Title</label>
                        <p className="text-gray-900 font-medium">{selectedBooking.event_id.title || 'N/A'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Event Date</label>
                        <p className="text-gray-900">{selectedBooking.event_id.event_date ? new Date(selectedBooking.event_id.event_date).toLocaleDateString() : 'N/A'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Start Time</label>
                        <p className="text-gray-900">{selectedBooking.event_id.start_time || 'N/A'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Location</label>
                        <p className="text-gray-900">{selectedBooking.event_id.location || 'N/A'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Venue</label>
                        <p className="text-gray-900">{selectedBooking.event_id.venue_name || 'N/A'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Event Type</label>
                        <p className="text-gray-900">{selectedBooking.event_id.event_type || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Customer Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Customer Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Name</label>
                    <p className="text-gray-900">{selectedBooking.contact_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <p className="text-gray-900">{selectedBooking.contact_email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Phone</label>
                    <p className="text-gray-900">{selectedBooking.contact_phone}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Tickets</label>
                    <p className="text-gray-900">{selectedBooking.number_of_tickets} × {selectedBooking.ticket_type || 'General'}</p>
                  </div>
                </div>
              </div>

              {/* Attendees Information */}
              {selectedBooking.attendees && selectedBooking.attendees.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Attendees Information</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="space-y-3">
                      {selectedBooking.attendees.map((attendee, index) => (
                        <div key={index} className="border-b border-gray-200 pb-3 last:border-b-0">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium text-gray-500">Name</label>
                              <p className="text-gray-900">{attendee.name}</p>
                            </div>
                            <div>
                              <label className="text-sm font-medium text-gray-500">Email</label>
                              <p className="text-gray-900">{attendee.email}</p>
                            </div>
                            <div>
                              <label className="text-sm font-medium text-gray-500">Age</label>
                              <p className="text-gray-900">{attendee.age || 'N/A'}</p>
                            </div>
                            <div>
                              <label className="text-sm font-medium text-gray-500">Special Requirements</label>
                              <p className="text-gray-900">{attendee.special_requirements || 'None'}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Special Requests & Requirements */}
              {(selectedBooking.special_requests || selectedBooking.dietary_requirements || selectedBooking.accessibility_needs) && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Special Requests & Requirements</h3>
                  <div className="bg-yellow-50 rounded-lg p-4">
                    {selectedBooking.special_requests && (
                      <div className="mb-3">
                        <label className="text-sm font-medium text-gray-500">Special Requests</label>
                        <p className="text-gray-900">{selectedBooking.special_requests}</p>
                      </div>
                    )}
                    {selectedBooking.dietary_requirements && selectedBooking.dietary_requirements.length > 0 && (
                      <div className="mb-3">
                        <label className="text-sm font-medium text-gray-500">Dietary Requirements</label>
                        <p className="text-gray-900">{Array.isArray(selectedBooking.dietary_requirements) ? selectedBooking.dietary_requirements.join(', ') : selectedBooking.dietary_requirements}</p>
                      </div>
                    )}
                    {selectedBooking.accessibility_needs && selectedBooking.accessibility_needs.length > 0 && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Accessibility Needs</label>
                        <p className="text-gray-900">{Array.isArray(selectedBooking.accessibility_needs) ? selectedBooking.accessibility_needs.join(', ') : selectedBooking.accessibility_needs}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Payment Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Payment Information</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold">${selectedBooking.subtotal?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Tax</span>
                    <span className="font-semibold">${selectedBooking.tax?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-200">
                    <span className="text-lg font-semibold">Total</span>
                    <span className="text-lg font-bold text-orange-600">${selectedBooking.total_amount?.toFixed(2) || '0.00'}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => setShowBookingDetails(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>
                {selectedBooking.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        handleAcceptBooking(selectedBooking._id);
                        setShowBookingDetails(false);
                      }}
                      className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => {
                        handleRejectBooking(selectedBooking._id);
                        setShowBookingDetails(false);
                      }}
                      className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                    >
                      Reject
                    </button>
                  </>
                )}
                {selectedBooking.status === 'confirmed' && (
                  <button
                    onClick={() => {
                      handleCheckIn(selectedBooking._id);
                      setShowBookingDetails(false);
                    }}
                    className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                  >
                    Check In
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event Form Modal */}
      {showEventForm && (
        <EventForm
          event={selectedEvent}
          onSave={handleSaveEvent}
          onCancel={() => setShowEventForm(false)}
          imageUpload={imageUpload}
          setImageUpload={setImageUpload}
          imageUploading={imageUploading}
          handleImageUpload={handleImageUpload}
        />
      )}

      {/* Ticket Form Modal */}
      {showTicketForm && (
        <TicketForm
          ticket={selectedTicket}
          onSave={handleSaveTicket}
          onCancel={() => setShowTicketForm(false)}
        />
      )}

      {/* Ticket Details Modal */}
      {showTicketDetails && selectedTicketDetails && (
        <TicketDetailsModal
          ticketDetails={selectedTicketDetails}
          onClose={() => setShowTicketDetails(false)}
        />
      )}
    </div>
  );
};

// EventForm Component
const EventForm = ({ event, onSave, onCancel, imageUpload, setImageUpload, imageUploading, handleImageUpload }) => {
  const [formData, setFormData] = useState({
    title: event?.title || '',
    description: event?.description || '',
    event_date: event?.event_date ? new Date(event.event_date).toISOString().split('T')[0] : '',
    start_time: event?.start_time || '',
    end_time: event?.end_time || '',
    location: event?.location || '',
    venue_name: event?.venue_name || '',
    event_type: event?.event_type || '',
    capacity: event?.capacity || 1,
    price: event?.ticket_price || event?.price || '',
    image_url: event?.cover_image || event?.image_url || '',
    is_active: event?.is_active !== undefined ? event.is_active : (event?.status === 'published'),
    requirements: event?.requirements || '',
    age_restrictions: event?.age_restrictions || '',
    duration_hours: event?.duration ? Math.floor(event.duration / 60) : '',
    is_virtual: event?.is_virtual || false,
    virtual_event_link: event?.virtual_event_link || '',
    registration_deadline: event?.registration_deadline ? new Date(event.registration_deadline).toISOString().split('T')[0] : '',
    cancellation_policy: event?.cancellation_policy || ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    let imageUrl = formData.image_url;

    if (imageUpload) {
      imageUrl = await handleImageUpload(imageUpload);
      if (!imageUrl) return;
    }

    const eventData = {
      ...formData,
      image_url: imageUrl,
      price: parseFloat(formData.price) || 0,
      capacity: parseInt(formData.capacity) || 1,
      duration_hours: parseInt(formData.duration_hours) || 0
    };

    onSave(eventData);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {event ? 'Edit Event' : 'Create New Event'}
            </h2>
            <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Event Title *</label>
                <input type="text" name="title" value={formData.title} onChange={handleChange} required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                <textarea name="description" value={formData.description} onChange={handleChange} required rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Event Date *</label>
                <input type="date" name="event_date" value={formData.event_date} onChange={handleChange} required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Time *</label>
                <input type="time" name="start_time" value={formData.start_time} onChange={handleChange} required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                <input type="time" name="end_time" value={formData.end_time} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration (hours)</label>
                <input type="number" name="duration_hours" value={formData.duration_hours} onChange={handleChange} min="0" step="0.5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
                <input type="text" name="location" value={formData.location} onChange={handleChange} required placeholder="City or Address"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Venue Name</label>
                <input type="text" name="venue_name" value={formData.venue_name} onChange={handleChange} placeholder="e.g., Convention Center"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Event Type *</label>
                <select name="event_type" value={formData.event_type} onChange={handleChange} required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500">
                  <option value="">Select Type</option>
                  <option value="concert">Concert</option>
                  <option value="festival">Festival</option>
                  <option value="conference">Conference</option>
                  <option value="workshop">Workshop</option>
                  <option value="sports">Sports</option>
                  <option value="art">Art Exhibition</option>
                  <option value="food">Food & Dining</option>
                  <option value="cultural">Cultural</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Capacity *</label>
                <input type="number" name="capacity" value={formData.capacity} onChange={handleChange} min="1" required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ticket Price ($)</label>
                <input type="number" name="price" value={formData.price} onChange={handleChange} min="0" step="0.01" placeholder="Leave 0 for free events"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Registration Deadline</label>
                <input type="date" name="registration_deadline" value={formData.registration_deadline} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Requirements</label>
                <input type="text" name="requirements" value={formData.requirements} onChange={handleChange} placeholder="e.g., Valid ID, Vaccination card"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Age Restrictions</label>
                <input type="text" name="age_restrictions" value={formData.age_restrictions} onChange={handleChange} placeholder="e.g., 18+, All ages"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="is_virtual" checked={formData.is_virtual} onChange={handleChange}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" />
                  <span className="text-sm font-medium text-gray-700">This is a virtual event</span>
                </label>
              </div>

              {formData.is_virtual && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Virtual Event Link</label>
                  <input type="url" name="virtual_event_link" value={formData.virtual_event_link} onChange={handleChange} placeholder="https://zoom.us/j/..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
                </div>
              )}

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Cancellation Policy</label>
                <textarea name="cancellation_policy" value={formData.cancellation_policy} onChange={handleChange} rows="2"
                  placeholder="Describe your refund and cancellation policy"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Event Cover Image</label>
                <div className="space-y-4">
                  {(formData.image_url || imageUpload) && (
                    <div className="flex items-center space-x-4">
                      <img src={imageUpload ? URL.createObjectURL(imageUpload) : formData.image_url} alt="Preview" className="w-32 h-32 object-cover rounded-lg border" />
                      <button type="button" onClick={() => { setFormData({ ...formData, image_url: '' }); setImageUpload(null); }} className="text-red-600 hover:text-red-800 text-sm">
                        Remove Image
                      </button>
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <input type="file" accept="image/*" onChange={(e) => setImageUpload(e.target.files[0])}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100" />
                    <span className="text-gray-400 self-center">or</span>
                    <input type="url" name="image_url" value={formData.image_url} onChange={handleChange}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="Enter image URL" />
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleChange}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" />
                  <span className="text-sm font-medium text-gray-700">Publish Event (make it visible to users)</span>
                </label>
              </div>
            </div>

            <div className="flex gap-4 pt-6 border-t">
              <button type="button" onClick={onCancel} className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={imageUploading}
                className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed">
                {imageUploading ? 'Uploading...' : (event ? 'Update Event' : 'Create Event')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// TicketForm Component - Add this after EventForm
const TicketForm = ({ ticket, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    ticket_name: ticket?.ticket_name || '',
    ticket_type: ticket?.ticket_type || 'general',
    description: ticket?.description || '',
    price: ticket?.price || '',
    quantity: ticket?.quantity || '',
    available_from: ticket?.available_from ? new Date(ticket.available_from).toISOString().split('T')[0] : '',
    available_until: ticket?.available_until ? new Date(ticket.available_until).toISOString().split('T')[0] : '',
    benefits: Array.isArray(ticket?.benefits) ? ticket.benefits.join(', ') : (ticket?.benefits || ''),
    restrictions: Array.isArray(ticket?.restrictions) ? ticket.restrictions.join(', ') : (ticket?.restrictions || ''),
    is_active: ticket?.is_active !== undefined ? ticket.is_active : true,
    max_per_booking: ticket?.max_per_booking || 10,
    min_per_booking: ticket?.min_per_booking || 1
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {ticket ? 'Edit Ticket' : 'Create New Ticket'}
            </h2>
            <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Ticket Name *</label>
                <input type="text" name="ticket_name" value={formData.ticket_name} onChange={handleChange} required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ticket Type *</label>
                <select name="ticket_type" value={formData.ticket_type} onChange={handleChange} required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500">
                  <option value="general">General</option>
                  <option value="vip">VIP</option>
                  <option value="standard">Standard</option>
                  <option value="early_bird">Early Bird</option>
                  <option value="group">Group</option>
                  <option value="student">Student</option>
                  <option value="senior">Senior</option>
                  <option value="premium">Premium</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price ($) *</label>
                <input type="number" name="price" value={formData.price} onChange={handleChange} min="0" step="0.01" required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quantity *</label>
                <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} min="1" required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Min Per Booking</label>
                <input type="number" name="min_per_booking" value={formData.min_per_booking} onChange={handleChange} min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Max Per Booking</label>
                <input type="number" name="max_per_booking" value={formData.max_per_booking} onChange={handleChange} min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Available From</label>
                <input type="date" name="available_from" value={formData.available_from} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Available Until</label>
                <input type="date" name="available_until" value={formData.available_until} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Benefits (comma separated)</label>
                <input type="text" name="benefits" value={formData.benefits} onChange={handleChange}
                  placeholder="Access to VIP area, Free drinks, Priority seating"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Restrictions (comma separated)</label>
                <input type="text" name="restrictions" value={formData.restrictions} onChange={handleChange}
                  placeholder="Age 18+, Valid ID required, No outside food"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" />
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleChange}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" />
                  <span className="text-sm font-medium text-gray-700">Active Ticket</span>
                </label>
              </div>
            </div>

            <div className="flex gap-4 pt-6 border-t">
              <button type="button" onClick={onCancel}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button type="submit"
                className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600">
                {ticket ? 'Update Ticket' : 'Create Ticket'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// TicketDetailsModal Component - Add this after TicketForm
const TicketDetailsModal = ({ ticketDetails, onClose }) => {
  const { ticket, statistics, event } = ticketDetails;

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{ticket.ticket_name}</h2>
              <p className="text-gray-600">Ticket Details & Statistics</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Ticket Information */}
            <div className="space-y-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ticket Name:</span>
                    <span className="font-medium text-gray-900">{ticket.ticket_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type:</span>
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 capitalize">
                      {ticket.ticket_type.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Price:</span>
                    <span className="font-bold text-orange-600">{formatPrice(ticket.price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${ticket.is_active
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                      }`}>
                      {ticket.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Event Information</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Event:</span>
                    <span className="font-medium text-gray-900">{event?.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-medium text-gray-900">{event?.location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Event Date:</span>
                    <span className="font-medium text-gray-900">{formatDate(event?.event_date)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Availability</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Available From:</span>
                    <span className="font-medium text-gray-900">{formatDate(ticket.available_from)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Available Until:</span>
                    <span className="font-medium text-gray-900">{formatDate(ticket.available_until)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Min per Booking:</span>
                    <span className="font-medium text-gray-900">{ticket.min_per_booking}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Max per Booking:</span>
                    <span className="font-medium text-gray-900">{ticket.max_per_booking}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Statistics */}
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Statistics</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Quantity:</span>
                    <span className="text-2xl font-bold text-gray-900">{statistics.total_quantity}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Sold:</span>
                    <span className="text-2xl font-bold text-green-600">{statistics.sold_count}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Available:</span>
                    <span className="text-2xl font-bold text-blue-600">{statistics.available_quantity}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Sales Percentage:</span>
                    <span className="text-xl font-bold text-orange-600">{statistics.sales_percentage}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Revenue:</span>
                    <span className="text-2xl font-bold text-green-600">{formatPrice(statistics.revenue)}</span>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Sales Progress</span>
                    <span>{statistics.sales_percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(statistics.sales_percentage, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {ticket.description && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                  <p className="text-gray-700 leading-relaxed">{ticket.description}</p>
                </div>
              )}

              {ticket.benefits && ticket.benefits.length > 0 && (
                <div className="bg-green-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Benefits</h3>
                  <ul className="space-y-2">
                    {ticket.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start">
                        <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span className="text-gray-700">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {ticket.restrictions && ticket.restrictions.length > 0 && (
                <div className="bg-red-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Restrictions</h3>
                  <ul className="space-y-2">
                    {ticket.restrictions.map((restriction, index) => (
                      <li key={index} className="flex items-start">
                        <svg className="w-5 h-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <span className="text-gray-700">{restriction}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t mt-6">
            <button onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventManagerDashboard;