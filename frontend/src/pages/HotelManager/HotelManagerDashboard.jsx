// // import React, { useState, useEffect, useContext } from 'react';
// // import { AuthContext } from '../../context/AuthContext';
// // import { hotelBookingAPI } from '../../services/api';
// // import api from '../../services/api';
// // import { toast } from 'react-hot-toast';
// // import {
// //   PlusIcon,
// //   MagnifyingGlassIcon,
// //   PencilIcon,
// //   TrashIcon,
// //   EyeIcon,
// //   CheckCircleIcon,
// //   XCircleIcon,
// //   UserIcon,
// //   CalendarIcon,
// //   HomeIcon,
// //   ClockIcon,
// //   CurrencyDollarIcon,
// //   PhotoIcon,
// //   ArrowRightOnRectangleIcon,
// // } from '@heroicons/react/24/outline';

// // // Import GalleryManager if it's missing
// // // If GalleryManager doesn't exist, you might need to create a placeholder component
// // const GalleryManager = () => <div>Gallery Manager Component</div>;

// // const HotelManagerDashboard = () => {
// //   const { user } = useContext(AuthContext);
// //   const [activeTab, setActiveTab] = useState('bookings');
// //   const [bookings, setBookings] = useState([]);
// //   const [rooms, setRooms] = useState([]);
// //   const [packages, setPackages] = useState([]);
// //   const [loading, setLoading] = useState(false);
// //   const [searchTerm, setSearchTerm] = useState('');
// //   const [selectedStatus, setSelectedStatus] = useState('all');
// //   const [selectedBooking, setSelectedBooking] = useState(null);
// //   const [showBookingDetails, setShowBookingDetails] = useState(false);
// //   const [showRoomForm, setShowRoomForm] = useState(false);
// //   const [selectedRoom, setSelectedRoom] = useState(null);

// //   // Add missing package-related state variables
// //   const [showPackageForm, setShowPackageForm] = useState(false);
// //   const [selectedPackage, setSelectedPackage] = useState(null);
// //   const [packageFormData, setPackageFormData] = useState({
// //     package_name: '',
// //     description: '',
// //     price: '',
// //     duration_nights: '',
// //     inclusions: '',
// //     room_type: '',
// //     max_guests: '',
// //     is_active: true,
// //     image_url: ''
// //   });

// //   // Stats
// //   const [stats, setStats] = useState({
// //     totalBookings: 0,
// //     pendingBookings: 0,
// //     confirmedBookings: 0,
// //     checkedInGuests: 0,
// //     totalRevenue: 0
// //   });

// //   useEffect(() => {
// //     if (activeTab === 'bookings') {
// //       fetchBookings();
// //     } else if (activeTab === 'rooms') {
// //       fetchRooms();
// //     } else if (activeTab === 'packages') {
// //       fetchPackages();
// //     }
// //   }, [activeTab, selectedStatus]);

// //   const fetchBookings = async () => {
// //     try {
// //       setLoading(true);
// //       const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};
// //       const response = await hotelBookingAPI.getManagerBookings(params);

// //       if (response.success) {
// //         setBookings(response.data.bookings);
// //         calculateStats(response.data.bookings);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching bookings:', error);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const fetchRooms = async () => {
// //     try {
// //       setLoading(true);
// //       // Use the getMyRooms method which now points to /hotel-manager/rooms endpoint
// //       const response = await api.roomManagement.getMyRooms();

// //       if (response.success) {
// //         setRooms(response.data.rooms || []);
// //       } else {
// //         toast.error(response.message || 'Failed to fetch rooms');
// //         setRooms([]);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching rooms:', error);
// //       setRooms([]);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const fetchPackages = async () => {
// //     try {
// //       setLoading(true);
// //       // Use the getMyPackages method which now points to /packages endpoint
// //       const response = await api.packageManagement.getMyPackages();

// //       if (response.success) {
// //         setPackages(response.data.packages || []);
// //       } else {
// //         toast.error(response.message || 'Failed to fetch packages');
// //         setPackages([]);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching packages:', error);
// //       setPackages([]);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const calculateStats = (bookingsList) => {
// //     const stats = {
// //       totalBookings: bookingsList.length,
// //       pendingBookings: bookingsList.filter(b => b.status === 'pending').length,
// //       confirmedBookings: bookingsList.filter(b => b.status === 'confirmed').length,
// //       checkedInGuests: bookingsList.filter(b => b.status === 'checked_in').length,
// //       totalRevenue: bookingsList
// //         .filter(b => ['confirmed', 'checked_in', 'checked_out'].includes(b.status))
// //         .reduce((sum, b) => sum + (b.total_amount || 0), 0)
// //     };
// //     setStats(stats);
// //   };

// //   const handleAcceptBooking = async (bookingId) => {
// //     if (!confirm('Accept this booking?')) return;

// //     try {
// //       const response = await hotelBookingAPI.updateStatus(bookingId, {
// //         status: 'confirmed',
// //         manager_response: 'Booking confirmed! We look forward to hosting you.'
// //       });

// //       if (response.success) {
// //         alert('Booking accepted successfully!');
// //         fetchBookings();
// //       }
// //     } catch (error) {
// //       console.error('Error accepting booking:', error);
// //       alert('Failed to accept booking');
// //     }
// //   };

// //   const handleRejectBooking = async (bookingId) => {
// //     const reason = prompt('Please enter reason for rejection:');
// //     if (!reason) return;

// //     try {
// //       const response = await hotelBookingAPI.updateStatus(bookingId, {
// //         status: 'rejected',
// //         manager_response: reason
// //       });

// //       if (response.success) {
// //         alert('Booking rejected');
// //         fetchBookings();
// //       }
// //     } catch (error) {
// //       console.error('Error rejecting booking:', error);
// //       alert('Failed to reject booking');
// //     }
// //   };

// //   const handleCheckIn = async (bookingId) => {
// //     if (!confirm('Check in this guest?')) return;

// //     try {
// //       const response = await hotelBookingAPI.checkIn(bookingId);

// //       if (response.success) {
// //         alert('Guest checked in successfully!');
// //         fetchBookings();
// //       }
// //     } catch (error) {
// //       console.error('Error checking in:', error);
// //       alert('Failed to check in guest');
// //     }
// //   };

// //   const handleCheckOut = async (bookingId) => {
// //     const extraCharges = prompt('Enter extra charges (if any, or 0):');
// //     if (extraCharges === null) return;

// //     try {
// //       const response = await hotelBookingAPI.checkOut(bookingId, {
// //         extra_charges: parseFloat(extraCharges) || 0
// //       });

// //       if (response.success) {
// //         alert('Guest checked out successfully!');
// //         fetchBookings();
// //       }
// //     } catch (error) {
// //       console.error('Error checking out:', error);
// //       alert('Failed to check out guest');
// //     }
// //   };

// //   const viewBookingDetails = async (bookingId) => {
// //     try {
// //       const response = await hotelBookingAPI.getBookingDetails(bookingId);
// //       if (response.success) {
// //         setSelectedBooking(response.data.booking);
// //         setShowBookingDetails(true);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching booking details:', error);
// //       alert('Failed to load booking details');
// //     }
// //   };

// //   const getStatusBadgeClass = (status) => {
// //     const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
// //     switch (status) {
// //       case 'pending':
// //         return `${baseClass} bg-yellow-100 text-yellow-800`;
// //       case 'confirmed':
// //         return `${baseClass} bg-green-100 text-green-800`;
// //       case 'checked_in':
// //         return `${baseClass} bg-purple-100 text-purple-800`;
// //       case 'checked_out':
// //         return `${baseClass} bg-blue-100 text-blue-800`;
// //       case 'cancelled':
// //       case 'rejected':
// //       case 'no_show':
// //         return `${baseClass} bg-red-100 text-red-800`;
// //       default:
// //         return `${baseClass} bg-gray-100 text-gray-800`;
// //     }
// //   };

// //   const formatDate = (dateString) => {
// //     return new Date(dateString).toLocaleDateString('en-US', {
// //       year: 'numeric',
// //       month: 'short',
// //       day: 'numeric'
// //     });
// //   };

// //   // Define filteredBookings
// //   const filteredBookings = bookings.filter(booking =>
// //     booking.tourist_id?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
// //     booking.booking_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
// //     booking.primary_guest?.name?.toLowerCase().includes(searchTerm.toLowerCase())
// //   );

// //   // Define filteredPackages OUTSIDE of any conditional rendering
// //   // This ensures it's available regardless of which tab is active
// //   const filteredPackages = packages.filter(pkg =>
// //     pkg.package_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
// //     pkg.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
// //     pkg.room_type?.toLowerCase().includes(searchTerm.toLowerCase())
// //   ) || [];  // Add a fallback empty array to prevent undefined errors

// //   // Room Management Functions
// //   const handleCreateRoom = () => {
// //     setSelectedRoom(null);
// //     setShowRoomForm(true);
// //   };

// //   const handleEditRoom = (room) => {
// //     setSelectedRoom(room);
// //     setShowRoomForm(true);
// //   };

// //   const handleDeleteRoom = async (roomId) => {
// //     if (!confirm('Are you sure you want to delete this room?')) return;

// //     try {
// //       const response = await api.roomManagement.deleteRoom(roomId);
// //       if (response.success) {
// //         alert('Room deleted successfully!');
// //         fetchRooms();
// //       }
// //     } catch (error) {
// //       console.error('Error deleting room:', error);
// //       alert('Failed to delete room');
// //     }
// //   };

// //   const handleSaveRoom = async (roomData) => {
// //     try {
// //       setLoading(true);

// //       // Get user data from localStorage
// //       const userData = JSON.parse(localStorage.getItem('user'));

// //       // Ensure manager_id is included in the request
// //       const roomPayload = {
// //         ...roomData,
// //         manager_id: userData?.id || userData?._id // Use ID from localStorage
// //       };

// //       let response;
// //       if (selectedRoom) {
// //         response = await api.roomManagement.updateRoom(selectedRoom._id, roomPayload);
// //       } else {
// //         response = await api.roomManagement.createRoom(roomPayload);
// //       }

// //       if (response.success) {
// //         toast.success(`Room ${selectedRoom ? 'updated' : 'created'} successfully!`);
// //         fetchRooms();
// //         setShowRoomForm(false);
// //         setSelectedRoom(null);
// //       } else {
// //         toast.error(response.message || `Failed to ${selectedRoom ? 'update' : 'create'} room`);
// //       }
// //     } catch (error) {
// //       console.error('Error saving room:', error);
// //       toast.error(error.message || `Failed to ${selectedRoom ? 'update' : 'create'} room`);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const handleEditPackage = (pkg) => {
// //     setSelectedPackage(pkg);
// //     setPackageFormData({
// //       package_name: pkg.package_name || '',
// //       description: pkg.description || '',
// //       price: pkg.price || '',
// //       duration_nights: pkg.duration_nights || '',
// //       inclusions: Array.isArray(pkg.inclusions) ? pkg.inclusions.join(', ') : pkg.inclusions || '',
// //       room_type: pkg.room_type || '',
// //       max_guests: pkg.max_guests || '',
// //       is_active: pkg.is_active !== undefined ? pkg.is_active : true,
// //       image_url: pkg.image_url || ''
// //     });
// //     setShowPackageForm(true);
// //   };

// //   const handleDeletePackage = async (packageId) => {
// //     if (!confirm('Are you sure you want to delete this package?')) return;

// //     try {
// //       const response = await api.packageManagement.deletePackage(packageId);
// //       if (response.success) {
// //         toast.success('Package deleted successfully!');
// //         fetchPackages();
// //       } else {
// //         toast.error(response.message || 'Failed to delete package');
// //       }
// //     } catch (error) {
// //       console.error('Error deleting package:', error);
// //       toast.error('Failed to delete package');
// //     }
// //   };

// //   const downloadReport = async () => {
// //     try {
// //       const params = {
// //         start_date: '2024-01-01',
// //         end_date: new Date().toISOString().split('T')[0]
// //       };

// //       await api.reports.downloadHotelManagerReportPDF(params);
// //     } catch (error) {
// //       console.error('Error downloading report:', error);
// //       alert('Failed to download report');
// //     }
// //   };

// //   return (
// //     <div className="min-h-screen bg-gray-50 p-6">
// //       {/* Header */}
// //       <div className="mb-8">
// //         <h1 className="text-3xl font-bold text-gray-900 mb-2">Hotel Manager Dashboard</h1>
// //         <p className="text-gray-600">Manage your hotel bookings, rooms, and packages</p>
// //       </div>

// //       {/* Stats Cards */}
// //       <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
// //         <div className="bg-white rounded-xl shadow-sm p-6">
// //           <div className="flex items-center justify-between">
// //             <div>
// //               <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
// //               <p className="text-3xl font-bold text-gray-900">{stats.totalBookings}</p>
// //             </div>
// //             <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
// //               <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
// //               </svg>
// //             </div>
// //           </div>
// //         </div>

// //         <div className="bg-white rounded-xl shadow-sm p-6">
// //           <div className="flex items-center justify-between">
// //             <div>
// //               <p className="text-sm text-gray-600 mb-1">Pending</p>
// //               <p className="text-3xl font-bold text-yellow-600">{stats.pendingBookings}</p>
// //             </div>
// //             <ClockIcon className="w-12 h-12 text-yellow-500" />
// //           </div>
// //         </div>

// //         <div className="bg-white rounded-xl shadow-sm p-6">
// //           <div className="flex items-center justify-between">
// //             <div>
// //               <p className="text-sm text-gray-600 mb-1">Confirmed</p>
// //               <p className="text-3xl font-bold text-green-600">{stats.confirmedBookings}</p>
// //             </div>
// //             <CheckCircleIcon className="w-12 h-12 text-green-500" />
// //           </div>
// //         </div>

// //         <div className="bg-white rounded-xl shadow-sm p-6">
// //           <div className="flex items-center justify-between">
// //             <div>
// //               <p className="text-sm text-gray-600 mb-1">Checked In</p>
// //               <p className="text-3xl font-bold text-purple-600">{stats.checkedInGuests}</p>
// //             </div>
// //             <ArrowRightOnRectangleIcon className="w-12 h-12 text-purple-500" />
// //           </div>
// //         </div>

// //         <div className="bg-white rounded-xl shadow-sm p-6">
// //           <div className="flex items-center justify-between">
// //             <div>
// //               <p className="text-sm text-gray-600 mb-1">Revenue</p>
// //               <p className="text-2xl font-bold text-orange-600">${stats.totalRevenue.toFixed(2)}</p>
// //             </div>
// //             <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
// //               <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
// //               </svg>
// //             </div>
// //           </div>
// //         </div>
// //       </div>

// //       {/* Tabs */}
// //       <div className="bg-white rounded-xl shadow-sm mb-6">
// //         <div className="border-b border-gray-200">
// //           <nav className="flex -mb-px">
// //             <button
// //               onClick={() => setActiveTab('bookings')}
// //               className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'bookings'
// //                 ? 'border-orange-500 text-orange-600'
// //                 : 'border-transparent text-gray-500 hover:text-gray-700'
// //                 }`}
// //             >
// //               Bookings
// //             </button>
// //             <button
// //               onClick={() => setActiveTab('rooms')}
// //               className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'rooms'
// //                 ? 'border-orange-500 text-orange-600'
// //                 : 'border-transparent text-gray-500 hover:text-gray-700'
// //                 }`}
// //             >
// //               Rooms Management
// //             </button>
// //             <button
// //               onClick={() => setActiveTab('packages')}
// //               className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'packages'
// //                 ? 'border-orange-500 text-orange-600'
// //                 : 'border-transparent text-gray-500 hover:text-gray-700'
// //                 }`}
// //             >
// //               Packages
// //             </button>
// //             <button
// //               onClick={() => setActiveTab('calendar')}
// //               className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'calendar'
// //                 ? 'border-orange-500 text-orange-600'
// //                 : 'border-transparent text-gray-500 hover:text-gray-700'
// //                 }`}
// //             >
// //               Calendar
// //             </button>
// //             <button
// //               onClick={() => setActiveTab('gallery')}
// //               className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'gallery'
// //                 ? 'border-orange-500 text-orange-600'
// //                 : 'border-transparent text-gray-500 hover:text-gray-700'
// //                 }`}
// //             >
// //               <PhotoIcon className="w-4 h-4 inline mr-2" />
// //               Gallery
// //             </button>
// //           </nav>
// //         </div>
// //       </div>

// //       {/* Bookings Tab */}
// //       {activeTab === 'bookings' && (
// //         <div className="space-y-6">
// //           <div className="bg-white rounded-xl shadow-sm p-4">
// //             <div className="flex flex-col md:flex-row gap-4">
// //               <div className="flex-1 relative">
// //                 <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
// //                 <input
// //                   type="text"
// //                   placeholder="Search bookings..."
// //                   value={searchTerm}
// //                   onChange={(e) => setSearchTerm(e.target.value)}
// //                   className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //               </div>

// //               {/* Report Button */}
// //               <button
// //                 onClick={downloadReport}
// //                 className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2 whitespace-nowrap"
// //               >
// //                 📊 Income Report
// //               </button>

// //               <div className="flex gap-2 overflow-x-auto">
// //                 {['all', 'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map((status) => (
// //                   <button
// //                     key={status}
// //                     onClick={() => setSelectedStatus(status)}
// //                     className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${selectedStatus === status
// //                       ? 'bg-orange-500 text-white'
// //                       : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
// //                       }`}
// //                   >
// //                     {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
// //                   </button>
// //                 ))}
// //               </div>
// //             </div>
// //           </div>

// //           <div className="bg-white rounded-xl shadow-sm overflow-hidden">
// //             {loading ? (
// //               <div className="flex items-center justify-center p-12">
// //                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
// //               </div>
// //             ) : (
// //               <div className="overflow-x-auto">
// //                 <table className="min-w-full divide-y divide-gray-200">
// //                   <thead className="bg-gray-50">
// //                     <tr>
// //                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
// //                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
// //                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-in</th>
// //                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-out</th>
// //                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guests</th>
// //                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
// //                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
// //                       <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
// //                     </tr>
// //                   </thead>
// //                   <tbody className="bg-white divide-y divide-gray-200">
// //                     {filteredBookings.length === 0 ? (
// //                       <tr>
// //                         <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
// //                           No bookings found
// //                         </td>
// //                       </tr>
// //                     ) : (
// //                       filteredBookings.map((booking) => (
// //                         <tr key={booking._id} className="hover:bg-gray-50">
// //                           <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
// //                             {booking.booking_number}
// //                           </td>
// //                           <td className="px-6 py-4 whitespace-nowrap">
// //                             <div className="text-sm font-medium text-gray-900">
// //                               {booking.primary_guest?.name || booking.tourist_id?.name}
// //                             </div>
// //                             <div className="text-sm text-gray-500">
// //                               {booking.primary_guest?.email || booking.tourist_id?.email}
// //                             </div>
// //                           </td>
// //                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
// //                             {formatDate(booking.check_in_date)}
// //                           </td>
// //                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
// //                             {formatDate(booking.check_out_date)}
// //                           </td>
// //                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
// //                             {booking.number_of_guests}
// //                           </td>
// //                           <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
// //                             ${booking.total_amount?.toFixed(2) || '0.00'}
// //                           </td>
// //                           <td className="px-6 py-4 whitespace-nowrap">
// //                             <span className={getStatusBadgeClass(booking.status)}>
// //                               {booking.status}
// //                             </span>
// //                           </td>
// //                           <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
// //                             <div className="flex items-center justify-end gap-2">
// //                               <button
// //                                 onClick={() => viewBookingDetails(booking._id)}
// //                                 className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
// //                                 title="View Details"
// //                               >
// //                                 <EyeIcon className="w-5 h-5" />
// //                               </button>
// //                               {booking.status === 'pending' && (
// //                                 <>
// //                                   <button
// //                                     onClick={() => handleAcceptBooking(booking._id)}
// //                                     className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-lg"
// //                                     title="Accept"
// //                                   >
// //                                     <CheckCircleIcon className="w-5 h-5" />
// //                                   </button>
// //                                   <button
// //                                     onClick={() => handleRejectBooking(booking._id)}
// //                                     className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
// //                                     title="Reject"
// //                                   >
// //                                     <XCircleIcon className="w-5 h-5" />
// //                                   </button>
// //                                 </>
// //                               )}
// //                               {booking.status === 'confirmed' && (
// //                                 <button
// //                                   onClick={() => handleCheckIn(booking._id)}
// //                                   className="px-3 py-1 bg-purple-500 text-white text-xs rounded-lg hover:bg-purple-600"
// //                                   title="Check In"
// //                                 >
// //                                   Check In
// //                                 </button>
// //                               )}
// //                               {booking.status === 'checked_in' && (
// //                                 <button
// //                                   onClick={() => handleCheckOut(booking._id)}
// //                                   className="px-3 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600"
// //                                   title="Check Out"
// //                                 >
// //                                   Check Out
// //                                 </button>
// //                               )}
// //                             </div>
// //                           </td>
// //                         </tr>
// //                       ))
// //                     )}
// //                   </tbody>
// //                 </table>
// //               </div>
// //             )}
// //           </div>
// //         </div>
// //       )}

// //       {/* Rooms Management Tab */}
// //       {activeTab === 'rooms' && (
// //         <div className="space-y-6">
// //           <div className="flex justify-between items-center">
// //             <h2 className="text-xl font-bold text-gray-900">Manage Rooms</h2>
// //             <button
// //               onClick={handleCreateRoom}
// //               className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
// //             >
// //               <PlusIcon className="w-5 h-5" />
// //               Add Room
// //             </button>
// //           </div>

// //           <div className="bg-white rounded-xl shadow-sm overflow-hidden">
// //             {loading ? (
// //               <div className="flex items-center justify-center p-12">
// //                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
// //               </div>
// //             ) : rooms.length === 0 ? (
// //               <div className="p-8 text-center text-gray-500">
// //                 <div className="mb-4">
// //                   <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
// //                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
// //                   </svg>
// //                 </div>
// //                 <h3 className="text-lg font-medium text-gray-900 mb-2">No rooms yet</h3>
// //                 <p className="text-gray-500 mb-4">Create your first room to start managing bookings</p>
// //                 <button
// //                   onClick={handleCreateRoom}
// //                   className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
// //                 >
// //                   Create Room
// //                 </button>
// //               </div>
// //             ) : (
// //               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
// //                 {rooms.map((room) => (
// //                   <div key={room._id} className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
// //                     {room.images && room.images[0] && (
// //                       <img
// //                         src={room.images[0]}
// //                         alt={room.room_type}
// //                         className="w-full h-48 object-cover"
// //                       />
// //                     )}
// //                     <div className="p-4">
// //                       <div className="flex justify-between items-start mb-2">
// //                         <h3 className="text-lg font-semibold text-gray-900">{room.room_type}</h3>
// //                         <span className={`px-2 py-1 rounded-full text-xs font-semibold ${room.is_available
// //                           ? 'bg-green-100 text-green-800'
// //                           : 'bg-red-100 text-red-800'
// //                           }`}>
// //                           {room.is_available ? 'Available' : 'Occupied'}
// //                         </span>
// //                       </div>

// //                       <p className="text-gray-600 text-sm mb-3 line-clamp-2">{room.description}</p>

// //                       <div className="flex justify-between items-center mb-3">
// //                         <span className="text-sm text-gray-500">
// //                           Capacity: {room.capacity} guests
// //                         </span>
// //                         <span className="text-lg font-bold text-orange-600">
// //                           ${room.price_per_night}/night
// //                         </span>
// //                       </div>

// //                       {room.amenities && room.amenities.length > 0 && (
// //                         <div className="mb-3">
// //                           <div className="flex flex-wrap gap-1">
// //                             {room.amenities.slice(0, 3).map((amenity, index) => (
// //                               <span key={index} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
// //                                 {amenity}
// //                               </span>
// //                             ))}
// //                             {room.amenities.length > 3 && (
// //                               <span className="text-xs text-gray-500">+{room.amenities.length - 3} more</span>
// //                             )}
// //                           </div>
// //                         </div>
// //                       )}

// //                       <div className="flex gap-2">
// //                         <button
// //                           onClick={() => handleEditRoom(room)}
// //                           className="flex-1 px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 flex items-center justify-center gap-1"
// //                         >
// //                           <PencilIcon className="w-4 h-4" />
// //                           Edit
// //                         </button>
// //                         <button
// //                           onClick={() => handleDeleteRoom(room._id)}
// //                           className="px-3 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 flex items-center justify-center"
// //                         >
// //                           <TrashIcon className="w-4 h-4" />
// //                         </button>
// //                       </div>
// //                     </div>
// //                   </div>
// //                 ))}
// //               </div>
// //             )}
// //           </div>
// //         </div>
// //       )}

// //       {/* Packages Tab */}
// //       {activeTab === 'packages' && (
// //         <div className="space-y-6">
// //           <div className="flex justify-between items-center">
// //             <h2 className="text-xl font-bold">Manage Packages</h2>
// //             <button
// //               onClick={() => {
// //                 setSelectedPackage(null);
// //                 setPackageFormData({
// //                   package_name: '',
// //                   description: '',
// //                   price: '',
// //                   duration_nights: '',
// //                   inclusions: '',
// //                   room_type: '',
// //                   max_guests: '',
// //                   is_active: true,
// //                   image_url: ''
// //                 });
// //                 setShowPackageForm(true);
// //               }}
// //               className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
// //             >
// //               <PlusIcon className="w-5 h-5" />
// //               Add Package
// //             </button>
// //           </div>

// //           {/* Search Bar */}
// //           <div className="bg-white rounded-xl shadow-sm p-4">
// //             <div className="relative">
// //               <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
// //               <input
// //                 type="text"
// //                 placeholder="Search packages by name, room type, or description..."
// //                 value={searchTerm}
// //                 onChange={(e) => setSearchTerm(e.target.value)}
// //                 className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
// //               />
// //             </div>
// //           </div>

// //           {/* Packages Grid */}
// //           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
// //             {loading ? (
// //               <div className="col-span-3 flex justify-center p-12">
// //                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
// //               </div>
// //             ) : filteredPackages.length === 0 ? (
// //               <div className="col-span-3 text-center py-12 bg-white rounded-lg shadow">
// //                 <p className="text-gray-600 mb-4">No packages found. Create your first package!</p>
// //                 <button
// //                   onClick={() => {
// //                     setSelectedPackage(null);
// //                     setPackageFormData({
// //                       package_name: '',
// //                       description: '',
// //                       price: '',
// //                       duration_nights: '',
// //                       inclusions: '',
// //                       room_type: '',
// //                       max_guests: '',
// //                       is_active: true,
// //                       image_url: ''
// //                     });
// //                     setShowPackageForm(true);
// //                   }}
// //                   className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
// //                 >
// //                   Create Package
// //                 </button>
// //               </div>
// //             ) : (
// //               filteredPackages.map((pkg) => (
// //                 <div key={pkg._id || `package-${Math.random()}`} className="bg-white rounded-xl shadow-sm overflow-hidden">
// //                   {pkg.image_url && (
// //                     <img
// //                       src={pkg.image_url}
// //                       alt={pkg.package_name}
// //                       className="w-full h-48 object-cover"
// //                     />
// //                   )}
// //                   <div className="p-6">
// //                     <div className="flex justify-between items-start mb-3">
// //                       <h3 className="text-lg font-semibold text-gray-900">{pkg.package_name}</h3>
// //                       <span className={`px-2 py-1 rounded text-xs font-semibold ${pkg.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
// //                         }`}>
// //                         {pkg.is_active ? 'Active' : 'Inactive'}
// //                       </span>
// //                     </div>

// //                     <p className="text-sm text-gray-600 mb-3 line-clamp-2">{pkg.description}</p>

// //                     <div className="mb-3 space-y-2">
// //                       <div className="flex justify-between text-sm">
// //                         <span className="text-gray-600">Room Type:</span>
// //                         <span className="font-medium capitalize">{pkg.room_type}</span>
// //                       </div>
// //                       <div className="flex justify-between text-sm">
// //                         <span className="text-gray-600">Duration:</span>
// //                         <span className="font-medium">{pkg.duration_nights} nights</span>
// //                       </div>
// //                       <div className="flex justify-between text-sm">
// //                         <span className="text-gray-600">Max Guests:</span>
// //                         <span className="font-medium">{pkg.max_guests} people</span>
// //                       </div>
// //                     </div>

// //                     <div className="mb-4">
// //                       <p className="text-xs text-gray-500 mb-1">Inclusions:</p>
// //                       <div className="text-sm text-gray-600">
// //                         {Array.isArray(pkg.inclusions) ? pkg.inclusions.join(', ') : pkg.inclusions}
// //                       </div>
// //                     </div>

// //                     <p className="text-2xl font-bold text-orange-600 mb-4">
// //                       ${parseFloat(pkg.price || 0).toFixed(2)}
// //                     </p>

// //                     <div className="flex gap-2">
// //                       <button
// //                         onClick={() => handleEditPackage(pkg)}
// //                         className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2"
// //                       >
// //                         <PencilIcon className="w-4 h-4" />
// //                         Edit
// //                       </button>
// //                       <button
// //                         onClick={() => handleDeletePackage(pkg._id)}
// //                         className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center justify-center gap-2"
// //                       >
// //                         <TrashIcon className="w-4 h-4" />
// //                         Delete
// //                       </button>
// //                     </div>
// //                   </div>
// //                 </div>
// //               ))
// //             )}
// //           </div>
// //         </div>
// //       )}

// //       {/* Calendar Tab */}
// //       {activeTab === 'calendar' && (
// //         <div className="bg-white rounded-xl shadow-sm p-6">
// //           <h2 className="text-xl font-bold mb-6">Booking Calendar</h2>
// //           <p className="text-gray-500 text-center py-8">
// //             Calendar view of all bookings
// //             <br />
// //             <span className="text-sm">Visual representation of check-ins and check-outs</span>
// //           </p>
// //         </div>
// //       )}

// //       {/* Gallery Tab */}
// //       {activeTab === 'gallery' && (
// //         <div className="bg-white rounded-xl shadow-sm p-6">
// //           <GalleryManager />
// //         </div>
// //       )}

// //       {/* Booking Details Modal */}
// //       {showBookingDetails && selectedBooking && (
// //         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
// //           <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
// //             <div className="flex justify-between items-start mb-6">
// //               <h2 className="text-2xl font-bold">Booking Details</h2>
// //               <button
// //                 onClick={() => setShowBookingDetails(false)}
// //                 className="text-gray-400 hover:text-gray-600 text-2xl"
// //               >
// //                 ×
// //               </button>
// //             </div>

// //             <div className="space-y-6">
// //               <div className="grid grid-cols-2 gap-4">
// //                 <div>
// //                   <label className="text-sm font-medium text-gray-500">Booking Number</label>
// //                   <p className="text-lg font-semibold">{selectedBooking.booking_number}</p>
// //                 </div>
// //                 <div>
// //                   <label className="text-sm font-medium text-gray-500">Confirmation Code</label>
// //                   <p className="text-lg font-semibold">{selectedBooking.confirmation_code}</p>
// //                 </div>
// //               </div>

// //               <div>
// //                 <h3 className="text-lg font-semibold mb-3">Guest Information</h3>
// //                 <div className="grid grid-cols-2 gap-4">
// //                   <div>
// //                     <label className="text-sm font-medium text-gray-500">Name</label>
// //                     <p>{selectedBooking.primary_guest?.name}</p>
// //                   </div>
// //                   <div>
// //                     <label className="text-sm font-medium text-gray-500">Phone</label>
// //                     <p>{selectedBooking.primary_guest?.phone}</p>
// //                   </div>
// //                   <div>
// //                     <label className="text-sm font-medium text-gray-500">Email</label>
// //                     <p>{selectedBooking.primary_guest?.email}</p>
// //                   </div>
// //                   <div>
// //                     <label className="text-sm font-medium text-gray-500">Number of Guests</label>
// //                     <p>{selectedBooking.number_of_guests} ({selectedBooking.number_of_adults} adults, {selectedBooking.number_of_children} children)</p>
// //                   </div>
// //                 </div>
// //               </div>

// //               <div>
// //                 <h3 className="text-lg font-semibold mb-3">Stay Details</h3>
// //                 <div className="grid grid-cols-3 gap-4">
// //                   <div>
// //                     <label className="text-sm font-medium text-gray-500">Check-in</label>
// //                     <p>{formatDate(selectedBooking.check_in_date)}</p>
// //                   </div>
// //                   <div>
// //                     <label className="text-sm font-medium text-gray-500">Check-out</label>
// //                     <p>{formatDate(selectedBooking.check_out_date)}</p>
// //                   </div>
// //                   <div>
// //                     <label className="text-sm font-medium text-gray-500">Nights</label>
// //                     <p>{selectedBooking.number_of_nights}</p>
// //                   </div>
// //                 </div>
// //               </div>

// //               <div className="bg-gray-50 rounded-lg p-4">
// //                 <div className="flex justify-between mb-2">
// //                   <span>Room Charges</span>
// //                   <span className="font-semibold">${selectedBooking.room_charges?.toFixed(2)}</span>
// //                 </div>
// //                 <div className="flex justify-between mb-2">
// //                   <span>Service Charges</span>
// //                   <span className="font-semibold">${selectedBooking.service_charges?.toFixed(2)}</span>
// //                 </div>
// //                 <div className="flex justify-between mb-2">
// //                   <span>Tax</span>
// //                   <span className="font-semibold">${selectedBooking.tax?.toFixed(2)}</span>
// //                 </div>
// //                 <div className="flex justify-between pt-2 border-t">
// //                   <span className="text-lg font-semibold">Total</span>
// //                   <span className="text-lg font-bold text-orange-600">${selectedBooking.total_amount?.toFixed(2)}</span>
// //                 </div>
// //               </div>

// //               <div className="flex gap-3 pt-4 border-t">
// //                 <button
// //                   onClick={() => setShowBookingDetails(false)}
// //                   className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
// //                 >
// //                   Close
// //                 </button>
// //                 {selectedBooking.status === 'pending' && (
// //                   <>
// //                     <button
// //                       onClick={() => {
// //                         handleAcceptBooking(selectedBooking._id);
// //                         setShowBookingDetails(false);
// //                       }}
// //                       className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
// //                     >
// //                       Accept
// //                     </button>
// //                     <button
// //                       onClick={() => {
// //                         handleRejectBooking(selectedBooking._id);
// //                         setShowBookingDetails(false);
// //                       }}
// //                       className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
// //                     >
// //                       Reject
// //                     </button>
// //                   </>
// //                 )}
// //                 {selectedBooking.status === 'confirmed' && (
// //                   <button
// //                     onClick={() => {
// //                       handleCheckIn(selectedBooking._id);
// //                       setShowBookingDetails(false);
// //                     }}
// //                     className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
// //                   >
// //                     Check In
// //                   </button>
// //                 )}
// //                 {selectedBooking.status === 'checked_in' && (
// //                   <button
// //                     onClick={() => {
// //                       handleCheckOut(selectedBooking._id);
// //                       setShowBookingDetails(false);
// //                     }}
// //                     className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
// //                   >
// //                     Check Out
// //                   </button>
// //                 )}
// //               </div>
// //             </div>
// //           </div>
// //         </div>
// //       )}

// //       {/* Room Form Modal */}
// //       {showRoomForm && (
// //         <RoomForm
// //           room={selectedRoom}
// //           onSave={handleSaveRoom}
// //           onCancel={() => setShowRoomForm(false)}
// //         />
// //       )}

// //       {/* Package Form Modal */}
// //       {showPackageForm && (
// //         <PackageForm
// //           package={selectedPackage}
// //           formData={packageFormData}
// //           setFormData={setPackageFormData}
// //           onSave={async (packageData) => {
// //             try {
// //               setLoading(true);
// //               const userData = JSON.parse(localStorage.getItem('user'));

// //               // Prepare package payload with manager_id
// //               const packagePayload = {
// //                 ...packageData,
// //                 manager_id: userData?.id || userData?._id
// //               };

// //               let response;
// //               if (selectedPackage) {
// //                 response = await api.packageManagement.updatePackage(selectedPackage._id, packagePayload);
// //               } else {
// //                 response = await api.packageManagement.createPackage(packagePayload);
// //               }

// //               if (response.success) {
// //                 toast.success(`Package ${selectedPackage ? 'updated' : 'created'} successfully!`);
// //                 setShowPackageForm(false);
// //                 fetchPackages();
// //               } else {
// //                 toast.error(response.message || `Failed to ${selectedPackage ? 'update' : 'create'} package`);
// //               }
// //             } catch (error) {
// //               console.error('Error saving package:', error);
// //               toast.error(error.message || 'Failed to save package');
// //             } finally {
// //               setLoading(false);
// //             }
// //           }}
// //           onCancel={() => setShowPackageForm(false)}
// //         />
// //       )}
// //     </div>
// //   );
// // };

// // // Room Form Component
// // const RoomForm = ({ room, onSave, onCancel }) => {
// //   const [formData, setFormData] = useState({
// //     room_type: room?.room_type || '',
// //     description: room?.description || '',
// //     price_per_night: room?.price_per_night || '',
// //     capacity: room?.capacity || '',
// //     amenities: room?.amenities || [],
// //     images: room?.images || [],
// //     is_available: room?.is_available !== undefined ? room.is_available : true
// //   });

// //   const [newAmenity, setNewAmenity] = useState('');
// //   const [newImage, setNewImage] = useState('');

// //   const handleSubmit = (e) => {
// //     e.preventDefault();
// //     onSave(formData);
// //   };

// //   const handleChange = (e) => {
// //     const { name, value, type, checked } = e.target;
// //     setFormData(prev => ({
// //       ...prev,
// //       [name]: type === 'checkbox' ? checked : value
// //     }));
// //   };

// //   const addAmenity = () => {
// //     if (newAmenity.trim() && !formData.amenities.includes(newAmenity.trim())) {
// //       setFormData(prev => ({
// //         ...prev,
// //         amenities: [...prev.amenities, newAmenity.trim()]
// //       }));
// //       setNewAmenity('');
// //     }
// //   };

// //   const removeAmenity = (amenity) => {
// //     setFormData(prev => ({
// //       ...prev,
// //       amenities: prev.amenities.filter(a => a !== amenity)
// //     }));
// //   };

// //   const addImage = () => {
// //     if (newImage.trim() && !formData.images.includes(newImage.trim())) {
// //       setFormData(prev => ({
// //         ...prev,
// //         images: [...prev.images, newImage.trim()]
// //       }));
// //       setNewImage('');
// //     }
// //   };

// //   const removeImage = (image) => {
// //     setFormData(prev => ({
// //       ...prev,
// //       images: prev.images.filter(img => img !== image)
// //     }));
// //   };

// //   return (
// //     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
// //       <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
// //         <div className="p-6">
// //           <div className="flex justify-between items-start mb-6">
// //             <h2 className="text-2xl font-bold text-gray-900">
// //               {room ? 'Edit Room' : 'Create New Room'}
// //             </h2>
// //             <button
// //               onClick={onCancel}
// //               className="text-gray-400 hover:text-gray-600 text-2xl"
// //             >
// //               ×
// //             </button>
// //           </div>

// //           <form onSubmit={handleSubmit} className="space-y-6">
// //             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
// //               <div>
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Room Type *
// //                 </label>
// //                 <input
// //                   type="text"
// //                   name="room_type"
// //                   value={formData.room_type}
// //                   onChange={handleChange}
// //                   required
// //                   placeholder="e.g., Deluxe Suite, Standard Room"
// //                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //               </div>

// //               <div>
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Price per Night ($) *
// //                 </label>
// //                 <input
// //                   type="number"
// //                   name="price_per_night"
// //                   value={formData.price_per_night}
// //                   onChange={handleChange}
// //                   required
// //                   min="0"
// //                   step="0.01"
// //                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //               </div>

// //               <div>
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Capacity (guests) *
// //                 </label>
// //                 <input
// //                   type="number"
// //                   name="capacity"
// //                   value={formData.capacity}
// //                   onChange={handleChange}
// //                   required
// //                   min="1"
// //                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //               </div>

// //               <div>
// //                 <label className="flex items-center gap-2">
// //                   <input
// //                     type="checkbox"
// //                     name="is_available"
// //                     checked={formData.is_available}
// //                     onChange={handleChange}
// //                     className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
// //                   />
// //                   <span className="text-sm font-medium text-gray-700">Available for Booking</span>
// //                 </label>
// //               </div>
// //             </div>

// //             <div>
// //               <label className="block text-sm font-medium text-gray-700 mb-2">
// //                 Description *
// //               </label>
// //               <textarea
// //                 name="description"
// //                 value={formData.description}
// //                 onChange={handleChange}
// //                 required
// //                 rows="3"
// //                 placeholder="Describe the room features, view, etc."
// //                 className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //               />
// //             </div>

// //             <div>
// //               <label className="block text-sm font-medium text-gray-700 mb-2">
// //                 Amenities
// //               </label>
// //               <div className="flex gap-2 mb-2">
// //                 <input
// //                   type="text"
// //                   value={newAmenity}
// //                   onChange={(e) => setNewAmenity(e.target.value)}
// //                   placeholder="Add amenity (e.g., WiFi, TV, AC)"
// //                   className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //                 <button
// //                   type="button"
// //                   onClick={addAmenity}
// //                   className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
// //                 >
// //                   Add
// //                 </button>
// //               </div>
// //               <div className="flex flex-wrap gap-2">
// //                 {formData.amenities.map((amenity, index) => (
// //                   <span
// //                     key={index}
// //                     className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
// //                   >
// //                     {amenity}
// //                     <button
// //                       type="button"
// //                       onClick={() => removeAmenity(amenity)}
// //                       className="text-blue-600 hover:text-blue-800"
// //                     >
// //                       ×
// //                     </button>
// //                   </span>
// //                 ))}
// //               </div>
// //             </div>

// //             <div>
// //               <label className="block text-sm font-medium text-gray-700 mb-2">
// //                 Room Images
// //               </label>
// //               <div className="flex gap-2 mb-2">
// //                 <input
// //                   type="url"
// //                   value={newImage}
// //                   onChange={(e) => setNewImage(e.target.value)}
// //                   placeholder="Add image URL"
// //                   className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //                 <button
// //                   type="button"
// //                   onClick={addImage}
// //                   className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
// //                 >
// //                   Add
// //                 </button>
// //               </div>
// //               <div className="space-y-2">
// //                 {formData.images.map((image, index) => (
// //                   <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
// //                     <img src={image} alt="Room" className="w-16 h-16 object-cover rounded" />
// //                     <span className="flex-1 text-sm text-gray-600 truncate">{image}</span>
// //                     <button
// //                       type="button"
// //                       onClick={() => removeImage(image)}
// //                       className="text-red-600 hover:text-red-800"
// //                     >
// //                       Remove
// //                     </button>
// //                   </div>
// //                 ))}
// //               </div>
// //             </div>

// //             <div className="flex gap-4 pt-6 border-t">
// //               <button
// //                 type="button"
// //                 onClick={onCancel}
// //                 className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
// //               >
// //                 Cancel
// //               </button>
// //               <button
// //                 type="submit"
// //                 className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
// //               >
// //                 {room ? 'Update Room' : 'Create Room'}
// //               </button>
// //             </div>
// //           </form>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // // PackageForm Component
// // const PackageForm = ({ package: pkg, formData, setFormData, onSave, onCancel }) => {
// //   const handleChange = (e) => {
// //     const { name, value, type, checked } = e.target;
// //     setFormData(prev => ({
// //       ...prev,
// //       [name]: type === 'checkbox' ? checked : value
// //     }));
// //   };

// //   const handleSubmit = (e) => {
// //     e.preventDefault();

// //     // Convert inclusions to array if it's a string
// //     const packageData = {
// //       ...formData,
// //       inclusions: typeof formData.inclusions === 'string' 
// //         ? formData.inclusions.split(',').map(item => item.trim()).filter(item => item)
// //         : formData.inclusions
// //     };

// //     onSave(packageData);};

// //   return (
// //     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
// //       <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
// //         <div className="p-6">
// //           <div className="flex justify-between items-start mb-6">
// //             <h2 className="text-2xl font-bold text-gray-900">
// //               {pkg ? 'Edit Package' : 'Create New Package'}
// //             </h2>
// //             <button
// //               onClick={onCancel}
// //               className="text-gray-400 hover:text-gray-600 text-2xl"
// //             >
// //               ×
// //             </button>
// //           </div>

// //           <form onSubmit={handleSubmit} className="space-y-6">
// //             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
// //               <div className="md:col-span-2">
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Package Name *
// //                 </label>
// //                 <input
// //                   type="text"
// //                   name="package_name"
// //                   value={formData.package_name}
// //                   onChange={handleChange}
// //                   required
// //                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //               </div>

// //               <div>
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Price ($) *
// //                 </label>
// //                 <input
// //                   type="number"
// //                   name="price"
// //                   value={formData.price}
// //                   onChange={handleChange}
// //                   required
// //                   min="0"
// //                   step="0.01"
// //                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //               </div>

// //               <div>
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Duration (Nights) *
// //                 </label>
// //                 <input
// //                   type="number"
// //                   name="duration_nights"
// //                   value={formData.duration_nights}
// //                   onChange={handleChange}
// //                   required
// //                   min="1"
// //                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //               </div>

// //               <div>
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Room Type *
// //                 </label>
// //                 <input
// //                   type="text"
// //                   name="room_type"
// //                   value={formData.room_type}
// //                   onChange={handleChange}
// //                   required
// //                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //               </div>

// //               <div>
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Max Guests *
// //                 </label>
// //                 <input
// //                   type="number"
// //                   name="max_guests"
// //                   value={formData.max_guests}
// //                   onChange={handleChange}
// //                   required
// //                   min="1"
// //                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //               </div>

// //               <div className="md:col-span-2">
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Description *
// //                 </label>
// //                 <textarea
// //                   name="description"
// //                   value={formData.description}
// //                   onChange={handleChange}
// //                   required
// //                   rows="3"
// //                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //               </div>

// //               <div className="md:col-span-2">
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Inclusions
// //                 </label>
// //                 <textarea
// //                   name="inclusions"
// //                   value={formData.inclusions}
// //                   onChange={handleChange}
// //                   placeholder="Enter inclusions, separated by commas"
// //                   rows="3"
// //                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //               </div>

// //               <div className="md:col-span-2">
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Image URL
// //                 </label>
// //                 <input
// //                   type="url"
// //                   name="image_url"
// //                   value={formData.image_url}
// //                   onChange={handleChange}
// //                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
// //                 />
// //               </div>

// //               <div>
// //                 <label className="flex items-center gap-2">
// //                   <input
// //                     type="checkbox"
// //                     name="is_active"
// //                     checked={formData.is_active}
// //                     onChange={handleChange}
// //                     className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
// //                   />
// //                   <span className="text-sm font-medium text-gray-700">Active Package</span>
// //                 </label>
// //               </div>
// //             </div>

// //             <div className="flex gap-4 pt-6 border-t">
// //               <button
// //                 type="button"
// //                 onClick={onCancel}
// //                 className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
// //               >
// //                 Cancel
// //               </button>
// //               <button
// //                 type="submit"
// //                 className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
// //               >
// //                 {pkg ? 'Update Package' : 'Create Package'}
// //               </button>
// //             </div>
// //           </form>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default HotelManagerDashboard;




// import React, { useState, useEffect, useContext } from 'react';
// import { AuthContext } from '../../context/AuthContext';
// import { hotelBookingAPI } from '../../services/api';
// import api from '../../services/api';
// import { toast } from 'react-hot-toast';
// import {
//   PlusIcon,
//   MagnifyingGlassIcon,
//   PencilIcon,
//   TrashIcon,
//   EyeIcon,
//   CheckCircleIcon,
//   XCircleIcon,
//   UserIcon,
//   CalendarIcon,
//   HomeIcon,
//   ClockIcon,
//   CurrencyDollarIcon,
//   PhotoIcon,
//   ArrowRightOnRectangleIcon,
// } from '@heroicons/react/24/outline';

// // Import GalleryManager if it's missing
// const GalleryManager = () => <div>Gallery Manager Component</div>;

// const HotelManagerDashboard = () => {
//   const { user } = useContext(AuthContext);
//   const [activeTab, setActiveTab] = useState('bookings');
//   const [bookings, setBookings] = useState([]);
//   const [rooms, setRooms] = useState([]);
//   const [packages, setPackages] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedStatus, setSelectedStatus] = useState('all');
//   const [selectedBooking, setSelectedBooking] = useState(null);
//   const [showBookingDetails, setShowBookingDetails] = useState(false);
//   const [showRoomForm, setShowRoomForm] = useState(false);
//   const [selectedRoom, setSelectedRoom] = useState(null);

//   // Package-related state variables
//   const [showPackageForm, setShowPackageForm] = useState(false);
//   const [selectedPackage, setSelectedPackage] = useState(null);
//   const [showPackageDetails, setShowPackageDetails] = useState(false);
//   const [packageFormData, setPackageFormData] = useState({
//     package_name: '',
//     description: '',
//     price: '',
//     duration_nights: '',
//     inclusions: '',
//     room_type: '',
//     max_guests: '',
//     is_active: true,
//     image_url: ''
//   });

//   // Stats
//   const [stats, setStats] = useState({
//     totalBookings: 0,
//     pendingBookings: 0,
//     confirmedBookings: 0,
//     checkedInGuests: 0,
//     totalRevenue: 0
//   });

//   useEffect(() => {
//     if (activeTab === 'bookings') {
//       fetchBookings();
//     } else if (activeTab === 'rooms') {
//       fetchRooms();
//     } else if (activeTab === 'packages') {
//       fetchPackages();
//     }
//   }, [activeTab, selectedStatus]);

//   const fetchBookings = async () => {
//     try {
//       setLoading(true);
//       const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};
//       const response = await hotelBookingAPI.getManagerBookings(params);

//       if (response.success) {
//         setBookings(response.data.bookings);
//         calculateStats(response.data.bookings);
//       }
//     } catch (error) {
//       console.error('Error fetching bookings:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchRooms = async () => {
//     try {
//       setLoading(true);
//       const response = await api.roomManagement.getMyRooms();

//       if (response.success) {
//         setRooms(response.data.rooms || []);
//       } else {
//         toast.error(response.message || 'Failed to fetch rooms');
//         setRooms([]);
//       }
//     } catch (error) {
//       console.error('Error fetching rooms:', error);
//       setRooms([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchPackages = async () => {
//     try {
//       setLoading(true);
//       const response = await api.packageManagement.getMyPackages();

//       if (response.success) {
//         setPackages(response.data.packages || []);
//       } else {
//         toast.error(response.message || 'Failed to fetch packages');
//         setPackages([]);
//       }
//     } catch (error) {
//       console.error('Error fetching packages:', error);
//       setPackages([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const calculateStats = (bookingsList) => {
//     const stats = {
//       totalBookings: bookingsList.length,
//       pendingBookings: bookingsList.filter(b => b.status === 'pending').length,
//       confirmedBookings: bookingsList.filter(b => b.status === 'confirmed').length,
//       checkedInGuests: bookingsList.filter(b => b.status === 'checked_in').length,
//       totalRevenue: bookingsList
//         .filter(b => ['confirmed', 'checked_in', 'checked_out'].includes(b.status))
//         .reduce((sum, b) => sum + (b.total_amount || 0), 0)
//     };
//     setStats(stats);
//   };

//   const handleAcceptBooking = async (bookingId) => {
//     if (!confirm('Accept this booking?')) return;

//     try {
//       const response = await hotelBookingAPI.updateStatus(bookingId, {
//         status: 'confirmed',
//         manager_response: 'Booking confirmed! We look forward to hosting you.'
//       });

//       if (response.success) {
//         alert('Booking accepted successfully!');
//         fetchBookings();
//       }
//     } catch (error) {
//       console.error('Error accepting booking:', error);
//       alert('Failed to accept booking');
//     }
//   };

//   const handleRejectBooking = async (bookingId) => {
//     const reason = prompt('Please enter reason for rejection:');
//     if (!reason) return;

//     try {
//       const response = await hotelBookingAPI.updateStatus(bookingId, {
//         status: 'rejected',
//         manager_response: reason
//       });

//       if (response.success) {
//         alert('Booking rejected');
//         fetchBookings();
//       }
//     } catch (error) {
//       console.error('Error rejecting booking:', error);
//       alert('Failed to reject booking');
//     }
//   };

//   const handleCheckIn = async (bookingId) => {
//     if (!confirm('Check in this guest?')) return;

//     try {
//       const response = await hotelBookingAPI.checkIn(bookingId);

//       if (response.success) {
//         alert('Guest checked in successfully!');
//         fetchBookings();
//       }
//     } catch (error) {
//       console.error('Error checking in:', error);
//       alert('Failed to check in guest');
//     }
//   };

//   const handleCheckOut = async (bookingId) => {
//     const extraCharges = prompt('Enter extra charges (if any, or 0):');
//     if (extraCharges === null) return;

//     try {
//       const response = await hotelBookingAPI.checkOut(bookingId, {
//         extra_charges: parseFloat(extraCharges) || 0
//       });

//       if (response.success) {
//         alert('Guest checked out successfully!');
//         fetchBookings();
//       }
//     } catch (error) {
//       console.error('Error checking out:', error);
//       alert('Failed to check out guest');
//     }
//   };

//   const viewBookingDetails = async (bookingId) => {
//     try {
//       const response = await hotelBookingAPI.getBookingDetails(bookingId);
//       if (response.success) {
//         setSelectedBooking(response.data.booking);
//         setShowBookingDetails(true);
//       }
//     } catch (error) {
//       console.error('Error fetching booking details:', error);
//       alert('Failed to load booking details');
//     }
//   };

//   const getStatusBadgeClass = (status) => {
//     const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
//     switch (status) {
//       case 'pending':
//         return `${baseClass} bg-yellow-100 text-yellow-800`;
//       case 'confirmed':
//         return `${baseClass} bg-green-100 text-green-800`;
//       case 'checked_in':
//         return `${baseClass} bg-purple-100 text-purple-800`;
//       case 'checked_out':
//         return `${baseClass} bg-blue-100 text-blue-800`;
//       case 'cancelled':
//       case 'rejected':
//       case 'no_show':
//         return `${baseClass} bg-red-100 text-red-800`;
//       default:
//         return `${baseClass} bg-gray-100 text-gray-800`;
//     }
//   };

//   const formatDate = (dateString) => {
//     return new Date(dateString).toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric'
//     });
//   };

//   const filteredBookings = bookings.filter(booking =>
//     booking.tourist_id?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     booking.booking_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     booking.primary_guest?.name?.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   const filteredPackages = packages.filter(pkg =>
//     pkg.package_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     pkg.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     pkg.room_type?.toLowerCase().includes(searchTerm.toLowerCase())
//   ) || [];

//   // Room Management Functions
//   const handleCreateRoom = () => {
//     setSelectedRoom(null);
//     setShowRoomForm(true);
//   };

//   const handleEditRoom = (room) => {
//     setSelectedRoom(room);
//     setShowRoomForm(true);
//   };

//   const handleDeleteRoom = async (roomId) => {
//     if (!confirm('Are you sure you want to delete this room?')) return;

//     try {
//       const response = await api.roomManagement.deleteRoom(roomId);
//       if (response.success) {
//         alert('Room deleted successfully!');
//         fetchRooms();
//       }
//     } catch (error) {
//       console.error('Error deleting room:', error);
//       alert('Failed to delete room');
//     }
//   };

//   const handleSaveRoom = async (roomData) => {
//     try {
//       setLoading(true);
//       const userData = JSON.parse(localStorage.getItem('user'));

//       const roomPayload = {
//         ...roomData,
//         manager_id: userData?.id || userData?._id
//       };

//       let response;
//       if (selectedRoom) {
//         response = await api.roomManagement.updateRoom(selectedRoom._id, roomPayload);
//       } else {
//         response = await api.roomManagement.createRoom(roomPayload);
//       }

//       if (response.success) {
//         toast.success(`Room ${selectedRoom ? 'updated' : 'created'} successfully!`);
//         fetchRooms();
//         setShowRoomForm(false);
//         setSelectedRoom(null);
//       } else {
//         toast.error(response.message || `Failed to ${selectedRoom ? 'update' : 'create'} room`);
//       }
//     } catch (error) {
//       console.error('Error saving room:', error);
//       toast.error(error.message || `Failed to ${selectedRoom ? 'update' : 'create'} room`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Package Management Functions
//   const viewPackageDetails = async (pkg) => {
//     setSelectedPackage(pkg);
//     setShowPackageDetails(true);
//   };

//   const handleEditPackage = (pkg) => {
//     setSelectedPackage(pkg);
//     setPackageFormData({
//       package_name: pkg.package_name || '',
//       description: pkg.description || '',
//       price: pkg.price || '',
//       duration_nights: pkg.duration_nights || '',
//       inclusions: Array.isArray(pkg.inclusions) ? pkg.inclusions.join(', ') : pkg.inclusions || '',
//       room_type: pkg.room_type || '',
//       max_guests: pkg.max_guests || '',
//       is_active: pkg.is_active !== undefined ? pkg.is_active : true,
//       image_url: pkg.image_url || ''
//     });
//     setShowPackageForm(true);
//   };

//   const handleDeletePackage = async (packageId) => {
//     if (!confirm('Are you sure you want to delete this package?')) return;

//     try {
//       const response = await api.packageManagement.deletePackage(packageId);
//       if (response.success) {
//         toast.success('Package deleted successfully!');
//         fetchPackages();
//       } else {
//         toast.error(response.message || 'Failed to delete package');
//       }
//     } catch (error) {
//       console.error('Error deleting package:', error);
//       toast.error('Failed to delete package');
//     }
//   };

//   const downloadReport = async () => {
//     try {
//       const params = {
//         start_date: '2024-01-01',
//         end_date: new Date().toISOString().split('T')[0]
//       };

//       await api.reports.downloadHotelManagerReportPDF(params);
//     } catch (error) {
//       console.error('Error downloading report:', error);
//       alert('Failed to download report');
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-6">
//       {/* Header */}
//       <div className="mb-8">
//         <h1 className="text-3xl font-bold text-gray-900 mb-2">Hotel Manager Dashboard</h1>
//         <p className="text-gray-600">Manage your hotel bookings, rooms, and packages</p>
//       </div>

//       {/* Stats Cards */}
//       <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
//         <div className="bg-white rounded-xl shadow-sm p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
//               <p className="text-3xl font-bold text-gray-900">{stats.totalBookings}</p>
//             </div>
//             <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
//               <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
//               </svg>
//             </div>
//           </div>
//         </div>

//         <div className="bg-white rounded-xl shadow-sm p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600 mb-1">Pending</p>
//               <p className="text-3xl font-bold text-yellow-600">{stats.pendingBookings}</p>
//             </div>
//             <ClockIcon className="w-12 h-12 text-yellow-500" />
//           </div>
//         </div>

//         <div className="bg-white rounded-xl shadow-sm p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600 mb-1">Confirmed</p>
//               <p className="text-3xl font-bold text-green-600">{stats.confirmedBookings}</p>
//             </div>
//             <CheckCircleIcon className="w-12 h-12 text-green-500" />
//           </div>
//         </div>

//         <div className="bg-white rounded-xl shadow-sm p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600 mb-1">Checked In</p>
//               <p className="text-3xl font-bold text-purple-600">{stats.checkedInGuests}</p>
//             </div>
//             <ArrowRightOnRectangleIcon className="w-12 h-12 text-purple-500" />
//           </div>
//         </div>

//         <div className="bg-white rounded-xl shadow-sm p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600 mb-1">Revenue</p>
//               <p className="text-2xl font-bold text-orange-600">${stats.totalRevenue.toFixed(2)}</p>
//             </div>
//             <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
//               <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//               </svg>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Tabs */}
//       <div className="bg-white rounded-xl shadow-sm mb-6">
//         <div className="border-b border-gray-200">
//           <nav className="flex -mb-px">
//             <button
//               onClick={() => setActiveTab('bookings')}
//               className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'bookings'
//                 ? 'border-orange-500 text-orange-600'
//                 : 'border-transparent text-gray-500 hover:text-gray-700'
//                 }`}
//             >
//               Bookings
//             </button>
//             <button
//               onClick={() => setActiveTab('rooms')}
//               className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'rooms'
//                 ? 'border-orange-500 text-orange-600'
//                 : 'border-transparent text-gray-500 hover:text-gray-700'
//                 }`}
//             >
//               Rooms Management
//             </button>
//             <button
//               onClick={() => setActiveTab('packages')}
//               className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'packages'
//                 ? 'border-orange-500 text-orange-600'
//                 : 'border-transparent text-gray-500 hover:text-gray-700'
//                 }`}
//             >
//               Packages
//             </button>
//             <button
//               onClick={() => setActiveTab('calendar')}
//               className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'calendar'
//                 ? 'border-orange-500 text-orange-600'
//                 : 'border-transparent text-gray-500 hover:text-gray-700'
//                 }`}
//             >
//               Calendar
//             </button>
//             <button
//               onClick={() => setActiveTab('gallery')}
//               className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'gallery'
//                 ? 'border-orange-500 text-orange-600'
//                 : 'border-transparent text-gray-500 hover:text-gray-700'
//                 }`}
//             >
//               <PhotoIcon className="w-4 h-4 inline mr-2" />
//               Gallery
//             </button>
//           </nav>
//         </div>
//       </div>

//       {/* Bookings Tab */}
//       {activeTab === 'bookings' && (
//         <div className="space-y-6">
//           <div className="bg-white rounded-xl shadow-sm p-4">
//             <div className="flex flex-col md:flex-row gap-4">
//               <div className="flex-1 relative">
//                 <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
//                 <input
//                   type="text"
//                   placeholder="Search bookings..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <button
//                 onClick={downloadReport}
//                 className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2 whitespace-nowrap"
//               >
//                 📊 Income Report
//               </button>

//               <div className="flex gap-2 overflow-x-auto">
//                 {['all', 'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map((status) => (
//                   <button
//                     key={status}
//                     onClick={() => setSelectedStatus(status)}
//                     className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${selectedStatus === status
//                       ? 'bg-orange-500 text-white'
//                       : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
//                       }`}
//                   >
//                     {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
//                   </button>
//                 ))}
//               </div>
//             </div>
//           </div>

//           <div className="bg-white rounded-xl shadow-sm overflow-hidden">
//             {loading ? (
//               <div className="flex items-center justify-center p-12">
//                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
//               </div>
//             ) : (
//               <div className="overflow-x-auto">
//                 <table className="min-w-full divide-y divide-gray-200">
//                   <thead className="bg-gray-50">
//                     <tr>
//                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
//                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
//                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-in</th>
//                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-out</th>
//                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guests</th>
//                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
//                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
//                       <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody className="bg-white divide-y divide-gray-200">
//                     {filteredBookings.length === 0 ? (
//                       <tr>
//                         <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
//                           No bookings found
//                         </td>
//                       </tr>
//                     ) : (
//                       filteredBookings.map((booking) => (
//                         <tr key={booking._id} className="hover:bg-gray-50">
//                           <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
//                             {booking.booking_number}
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap">
//                             <div className="text-sm font-medium text-gray-900">
//                               {booking.primary_guest?.name || booking.tourist_id?.name}
//                             </div>
//                             <div className="text-sm text-gray-500">
//                               {booking.primary_guest?.email || booking.tourist_id?.email}
//                             </div>
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                             {formatDate(booking.check_in_date)}
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                             {formatDate(booking.check_out_date)}
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                             {booking.number_of_guests}
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
//                             ${booking.total_amount?.toFixed(2) || '0.00'}
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap">
//                             <span className={getStatusBadgeClass(booking.status)}>
//                               {booking.status}
//                             </span>
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
//                             <div className="flex items-center justify-end gap-2">
//                               <button
//                                 onClick={() => viewBookingDetails(booking._id)}
//                                 className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
//                                 title="View Details"
//                               >
//                                 <EyeIcon className="w-5 h-5" />
//                               </button>
//                               {booking.status === 'pending' && (
//                                 <>
//                                   <button
//                                     onClick={() => handleAcceptBooking(booking._id)}
//                                     className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-lg"
//                                     title="Accept"
//                                   >
//                                     <CheckCircleIcon className="w-5 h-5" />
//                                   </button>
//                                   <button
//                                     onClick={() => handleRejectBooking(booking._id)}
//                                     className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
//                                     title="Reject"
//                                   >
//                                     <XCircleIcon className="w-5 h-5" />
//                                   </button>
//                                 </>
//                               )}
//                               {booking.status === 'confirmed' && (
//                                 <button
//                                   onClick={() => handleCheckIn(booking._id)}
//                                   className="px-3 py-1 bg-purple-500 text-white text-xs rounded-lg hover:bg-purple-600"
//                                   title="Check In"
//                                 >
//                                   Check In
//                                 </button>
//                               )}
//                               {booking.status === 'checked_in' && (
//                                 <button
//                                   onClick={() => handleCheckOut(booking._id)}
//                                   className="px-3 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600"
//                                   title="Check Out"
//                                 >
//                                   Check Out
//                                 </button>
//                               )}
//                             </div>
//                           </td>
//                         </tr>
//                       ))
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Rooms Management Tab */}
//       {activeTab === 'rooms' && (
//         <div className="space-y-6">
//           <div className="flex justify-between items-center">
//             <h2 className="text-xl font-bold text-gray-900">Manage Rooms</h2>
//             <button
//               onClick={handleCreateRoom}
//               className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
//             >
//               <PlusIcon className="w-5 h-5" />
//               Add Room
//             </button>
//           </div>

//           <div className="bg-white rounded-xl shadow-sm overflow-hidden">
//             {loading ? (
//               <div className="flex items-center justify-center p-12">
//                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
//               </div>
//             ) : rooms.length === 0 ? (
//               <div className="p-8 text-center text-gray-500">
//                 <div className="mb-4">
//                   <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
//                   </svg>
//                 </div>
//                 <h3 className="text-lg font-medium text-gray-900 mb-2">No rooms yet</h3>
//                 <p className="text-gray-500 mb-4">Create your first room to start managing bookings</p>
//                 <button
//                   onClick={handleCreateRoom}
//                   className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
//                 >
//                   Create Room
//                 </button>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
//                 {rooms.map((room) => (
//                   <div key={room._id} className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
//                     {room.images && room.images[0] && (
//                       <img
//                         src={room.images[0]}
//                         alt={room.room_type}
//                         className="w-full h-48 object-cover"
//                       />
//                     )}
//                     <div className="p-4">
//                       <div className="flex justify-between items-start mb-2">
//                         <h3 className="text-lg font-semibold text-gray-900">{room.room_type}</h3>
//                         <span className={`px-2 py-1 rounded-full text-xs font-semibold ${room.is_available
//                           ? 'bg-green-100 text-green-800'
//                           : 'bg-red-100 text-red-800'
//                           }`}>
//                           {room.is_available ? 'Available' : 'Occupied'}
//                         </span>
//                       </div>

//                       <p className="text-gray-600 text-sm mb-3 line-clamp-2">{room.description}</p>

//                       <div className="flex justify-between items-center mb-3">
//                         <span className="text-sm text-gray-500">
//                           Capacity: {room.capacity} guests
//                         </span>
//                         <span className="text-lg font-bold text-orange-600">
//                           ${room.price_per_night}/night
//                         </span>
//                       </div>

//                       {room.amenities && room.amenities.length > 0 && (
//                         <div className="mb-3">
//                           <div className="flex flex-wrap gap-1">
//                             {room.amenities.slice(0, 3).map((amenity, index) => (
//                               <span key={index} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
//                                 {amenity}
//                               </span>
//                             ))}
//                             {room.amenities.length > 3 && (
//                               <span className="text-xs text-gray-500">+{room.amenities.length - 3} more</span>
//                             )}
//                           </div>
//                         </div>
//                       )}

//                       <div className="flex gap-2">
//                         <button
//                           onClick={() => handleEditRoom(room)}
//                           className="flex-1 px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 flex items-center justify-center gap-1"
//                         >
//                           <PencilIcon className="w-4 h-4" />
//                           Edit
//                         </button>
//                         <button
//                           onClick={() => handleDeleteRoom(room._id)}
//                           className="px-3 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 flex items-center justify-center"
//                         >
//                           <TrashIcon className="w-4 h-4" />
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Packages Tab */}
//       {activeTab === 'packages' && (
//         <div className="space-y-6">
//           <div className="flex justify-between items-center">
//             <h2 className="text-xl font-bold">Manage Packages</h2>
//             <button
//               onClick={() => {
//                 setSelectedPackage(null);
//                 setPackageFormData({
//                   package_name: '',
//                   description: '',
//                   price: '',
//                   duration_nights: '',
//                   inclusions: '',
//                   room_type: '',
//                   max_guests: '',
//                   is_active: true,
//                   image_url: ''
//                 });
//                 setShowPackageForm(true);
//               }}
//               className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
//             >
//               <PlusIcon className="w-5 h-5" />
//               Add Package
//             </button>
//           </div>

//           {/* Search Bar */}
//           <div className="bg-white rounded-xl shadow-sm p-4">
//             <div className="relative">
//               <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="Search packages by name, room type, or description..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
//               />
//             </div>
//           </div>

//           {/* Packages Grid */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {loading ? (
//               <div className="col-span-3 flex justify-center p-12">
//                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
//               </div>
//             ) : filteredPackages.length === 0 ? (
//               <div className="col-span-3 text-center py-12 bg-white rounded-lg shadow">
//                 <p className="text-gray-600 mb-4">No packages found. Create your first package!</p>
//                 <button
//                   onClick={() => {
//                     setSelectedPackage(null);
//                     setPackageFormData({
//                       package_name: '',
//                       description: '',
//                       price: '',
//                       duration_nights: '',
//                       inclusions: '',
//                       room_type: '',
//                       max_guests: '',
//                       is_active: true,
//                       image_url: ''
//                     });
//                     setShowPackageForm(true);
//                   }}
//                   className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
//                 >
//                   Create Package
//                 </button>
//               </div>
//             ) : (
//               filteredPackages.map((pkg) => (
//                 <div key={pkg._id || `package-${Math.random()}`} className="bg-white rounded-xl shadow-sm overflow-hidden">
//                   {pkg.image_url && (
//                     <img
//                       src={pkg.image_url}
//                       alt={pkg.package_name}
//                       className="w-full h-48 object-cover"
//                     />
//                   )}
//                   <div className="p-6">
//                     <div className="flex justify-between items-start mb-3">
//                       <h3 className="text-lg font-semibold text-gray-900">{pkg.package_name}</h3>
//                       <span className={`px-2 py-1 rounded text-xs font-semibold ${pkg.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
//                         }`}>
//                         {pkg.is_active ? 'Active' : 'Inactive'}
//                       </span>
//                     </div>

//                     <p className="text-sm text-gray-600 mb-3 line-clamp-2">{pkg.description}</p>

//                     <div className="mb-3 space-y-2">
//                       <div className="flex justify-between text-sm">
//                         <span className="text-gray-600">Room Type:</span>
//                         <span className="font-medium capitalize">{pkg.room_type}</span>
//                       </div>
//                       <div className="flex justify-between text-sm">
//                         <span className="text-gray-600">Duration:</span>
//                         <span className="font-medium">{pkg.duration_nights} nights</span>
//                       </div>
//                       <div className="flex justify-between text-sm">
//                         <span className="text-gray-600">Max Guests:</span>
//                         <span className="font-medium">{pkg.max_guests} people</span>
//                       </div>
//                     </div>

//                     <p className="text-2xl font-bold text-orange-600 mb-4">
//                       ${parseFloat(pkg.price || 0).toFixed(2)}
//                     </p>

//                     <div className="flex gap-2">
//                       <button
//                         onClick={() => viewPackageDetails(pkg)}
//                         className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 flex items-center justify-center gap-2"
//                       >
//                         <EyeIcon className="w-4 h-4" />
//                         View
//                       </button>
//                       <button
//                         onClick={() => handleEditPackage(pkg)}
//                         className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2"
//                       >
//                         <PencilIcon className="w-4 h-4" />
//                         Edit
//                       </button>
//                       <button
//                         onClick={() => handleDeletePackage(pkg._id)}
//                         className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center justify-center gap-2"
//                       >
//                         <TrashIcon className="w-4 h-4" />
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               ))
//             )}
//           </div>
//         </div>
//       )}

//       {/* Calendar Tab */}
//       {activeTab === 'calendar' && (
//         <div className="bg-white rounded-xl shadow-sm p-6">
//           <h2 className="text-xl font-bold mb-6">Booking Calendar</h2>
//           <p className="text-gray-500 text-center py-8">
//             Calendar view of all bookings
//             <br />
//             <span className="text-sm">Visual representation of check-ins and check-outs</span>
//           </p>
//         </div>
//       )}

//       {/* Gallery Tab */}
//       {activeTab === 'gallery' && (
//         <div className="bg-white rounded-xl shadow-sm p-6">
//           <GalleryManager />
//         </div>
//       )}

//       {/* Booking Details Modal */}
//       {showBookingDetails && selectedBooking && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
//           <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
//             <div className="flex justify-between items-start mb-6">
//               <h2 className="text-2xl font-bold">Booking Details</h2>
//               <button
//                 onClick={() => setShowBookingDetails(false)}
//                 className="text-gray-400 hover:text-gray-600 text-2xl"
//               >
//                 ×
//               </button>
//             </div>

//             <div className="space-y-6">
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="text-sm font-medium text-gray-500">Booking Number</label>
//                   <p className="text-lg font-semibold">{selectedBooking.booking_number}</p>
//                 </div>
//                 <div>
//                   <label className="text-sm font-medium text-gray-500">Confirmation Code</label>
//                   <p className="text-lg font-semibold">{selectedBooking.confirmation_code}</p>
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">Guest Information</h3>
//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <label className="text-sm font-medium text-gray-500">Name</label>
//                     <p>{selectedBooking.primary_guest?.name}</p>
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium text-gray-500">Phone</label>
//                     <p>{selectedBooking.primary_guest?.phone}</p>
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium text-gray-500">Email</label>
//                     <p>{selectedBooking.primary_guest?.email}</p>
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium text-gray-500">Number of Guests</label>
//                     <p>{selectedBooking.number_of_guests} ({selectedBooking.number_of_adults} adults, {selectedBooking.number_of_children} children)</p>
//                   </div>
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">Stay Details</h3>
//                 <div className="grid grid-cols-3 gap-4">
//                   <div>
//                     <label className="text-sm font-medium text-gray-500">Check-in</label>
//                     <p>{formatDate(selectedBooking.check_in_date)}</p>
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium text-gray-500">Check-out</label>
//                     <p>{formatDate(selectedBooking.check_out_date)}</p>
//                   </div>
//                   <div>
//                     <label className="text-sm font-medium text-gray-500">Nights</label>
//                     <p>{selectedBooking.number_of_nights}</p>
//                   </div>
//                 </div>
//               </div>

//               <div className="bg-gray-50 rounded-lg p-4">
//                 <div className="flex justify-between mb-2">
//                   <span>Room Charges</span>
//                   <span className="font-semibold">${selectedBooking.room_charges?.toFixed(2)}</span>
//                 </div>
//                 <div className="flex justify-between mb-2">
//                   <span>Service Charges</span>
//                   <span className="font-semibold">${selectedBooking.service_charges?.toFixed(2)}</span>
//                 </div>
//                 <div className="flex justify-between mb-2">
//                   <span>Tax</span>
//                   <span className="font-semibold">${selectedBooking.tax?.toFixed(2)}</span>
//                 </div>
//                 <div className="flex justify-between pt-2 border-t">
//                   <span className="text-lg font-semibold">Total</span>
//                   <span className="text-lg font-bold text-orange-600">${selectedBooking.total_amount?.toFixed(2)}</span>
//                 </div>
//               </div>

//               <div className="flex gap-3 pt-4 border-t">
//                 <button
//                   onClick={() => setShowBookingDetails(false)}
//                   className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
//                 >
//                   Close
//                 </button>
//                 {selectedBooking.status === 'pending' && (
//                   <>
//                     <button
//                       onClick={() => {
//                         handleAcceptBooking(selectedBooking._id);
//                         setShowBookingDetails(false);
//                       }}
//                       className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
//                     >
//                       Accept
//                     </button>
//                     <button
//                       onClick={() => {
//                         handleRejectBooking(selectedBooking._id);
//                         setShowBookingDetails(false);
//                       }}
//                       className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
//                     >
//                       Reject
//                     </button>
//                   </>
//                 )}
//                 {selectedBooking.status === 'confirmed' && (
//                   <button
//                     onClick={() => {
//                       handleCheckIn(selectedBooking._id);
//                       setShowBookingDetails(false);
//                     }}
//                     className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
//                   >
//                     Check In
//                   </button>
//                 )}
//                 {selectedBooking.status === 'checked_in' && (
//                   <button
//                     onClick={() => {
//                       handleCheckOut(selectedBooking._id);
//                       setShowBookingDetails(false);
//                     }}
//                     className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
//                   >
//                     Check Out
//                   </button>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Room Form Modal */}
//       {showRoomForm && (
//         <RoomForm
//           room={selectedRoom}
//           onSave={handleSaveRoom}
//           onCancel={() => setShowRoomForm(false)}
//         />
//       )}

//       {/* Package Form Modal */}
//       {showPackageForm && (
//         <PackageForm
//           package={selectedPackage}
//           formData={packageFormData}
//           setFormData={setPackageFormData}
//           onSave={async (packageData) => {
//             try {
//               setLoading(true);
//               const userData = JSON.parse(localStorage.getItem('user'));

//               const packagePayload = {
//                 ...packageData,
//                 manager_id: userData?.id || userData?._id
//               };

//               let response;
//               if (selectedPackage) {
//                 response = await api.packageManagement.updatePackage(selectedPackage._id, packagePayload);
//               } else {
//                 response = await api.packageManagement.createPackage(packagePayload);
//               }

//               if (response.success) {
//                 toast.success(`Package ${selectedPackage ? 'updated' : 'created'} successfully!`);
//                 setShowPackageForm(false);
//                 fetchPackages();
//               } else {
//                 toast.error(response.message || `Failed to ${selectedPackage ? 'update' : 'create'} package`);
//               }
//             } catch (error) {
//               console.error('Error saving package:', error);
//               toast.error(error.message || 'Failed to save package');
//             } finally {
//               setLoading(false);
//             }
//           }}
//           onCancel={() => setShowPackageForm(false)}
//         />
//       )}

//       {/* Package Details Modal */}
//       {showPackageDetails && selectedPackage && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
//           <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
//             <div className="flex justify-between items-start mb-6">
//               <h2 className="text-2xl font-bold">Package Details</h2>
//               <button
//                 onClick={() => setShowPackageDetails(false)}
//                 className="text-gray-400 hover:text-gray-600 text-2xl"
//               >
//                 ×
//               </button>
//             </div>

//             <div className="space-y-6">
//               {selectedPackage.image_url && (
//                 <div className="mb-4">
//                   <img
//                     src={selectedPackage.image_url}
//                     alt={selectedPackage.package_name}
//                     className="w-full h-64 object-cover rounded-lg"
//                   />
//                 </div>
//               )}

//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="text-sm font-medium text-gray-500">Package Name</label>
//                   <p className="text-lg font-semibold">{selectedPackage.package_name}</p>
//                 </div>
//                 <div>
//                   <label className="text-sm font-medium text-gray-500">Status</label>
//                   <p>
//                     <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
//                       selectedPackage.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
//                     }`}>
//                       {selectedPackage.is_active ? 'Active' : 'Inactive'}
//                     </span>
//                   </p>
//                 </div>
//               </div>

//               <div>
//                 <label className="text-sm font-medium text-gray-500">Description</label>
//                 <p className="mt-1 text-gray-700">{selectedPackage.description}</p>
//               </div>

//               <div className="grid grid-cols-3 gap-4">
//                 <div>
//                   <label className="text-sm font-medium text-gray-500">Price</label>
//                   <p className="text-2xl font-bold text-orange-600">
//                     ${parseFloat(selectedPackage.price || 0).toFixed(2)}
//                   </p>
//                 </div>
//                 <div>
//                   <label className="text-sm font-medium text-gray-500">Duration</label>
//                   <p className="text-lg font-semibold">{selectedPackage.duration_nights} nights</p>
//                 </div>
//                 <div>
//                   <label className="text-sm font-medium text-gray-500">Max Guests</label>
//                   <p className="text-lg font-semibold">{selectedPackage.max_guests} people</p>
//                 </div>
//               </div>

//               <div>
//                 <label className="text-sm font-medium text-gray-500">Room Type</label>
//                 <p className="mt-1 text-lg capitalize">{selectedPackage.room_type}</p>
//               </div>

//               <div>
//                 <label className="text-sm font-medium text-gray-500">Inclusions</label>
//                 <div className="mt-2">
//                   {Array.isArray(selectedPackage.inclusions) ? (
//                     <ul className="list-disc list-inside space-y-1">
//                       {selectedPackage.inclusions.map((inclusion, index) => (
//                         <li key={index} className="text-gray-700">{inclusion}</li>
//                       ))}
//                     </ul>
//                   ) : (
//                     <p className="text-gray-700">{selectedPackage.inclusions}</p>
//                   )}
//                 </div>
//               </div>

//               <div className="flex gap-3 pt-4 border-t">
//                 <button
//                   onClick={() => setShowPackageDetails(false)}
//                   className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
//                 >
//                   Close
//                 </button>
//                 <button
//                   onClick={() => {
//                     setShowPackageDetails(false);
//                     handleEditPackage(selectedPackage);
//                   }}
//                   className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
//                 >
//                   Edit Package
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// // Room Form Component
// const RoomForm = ({ room, onSave, onCancel }) => {
//   const [formData, setFormData] = useState({
//     room_type: room?.room_type || '',
//     description: room?.description || '',
//     price_per_night: room?.price_per_night || '',
//     capacity: room?.capacity || '',
//     amenities: room?.amenities || [],
//     images: room?.images || [],
//     is_available: room?.is_available !== undefined ? room.is_available : true
//   });

//   const [newAmenity, setNewAmenity] = useState('');
//   const [newImage, setNewImage] = useState('');

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     onSave(formData);
//   };

//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: type === 'checkbox' ? checked : value
//     }));
//   };

//   const addAmenity = () => {
//     if (newAmenity.trim() && !formData.amenities.includes(newAmenity.trim())) {
//       setFormData(prev => ({
//         ...prev,
//         amenities: [...prev.amenities, newAmenity.trim()]
//       }));
//       setNewAmenity('');
//     }
//   };

//   const removeAmenity = (amenity) => {
//     setFormData(prev => ({
//       ...prev,
//       amenities: prev.amenities.filter(a => a !== amenity)
//     }));
//   };

//   const addImage = () => {
//     if (newImage.trim() && !formData.images.includes(newImage.trim())) {
//       setFormData(prev => ({
//         ...prev,
//         images: [...prev.images, newImage.trim()]
//       }));
//       setNewImage('');
//     }
//   };

//   const removeImage = (image) => {
//     setFormData(prev => ({
//       ...prev,
//       images: prev.images.filter(img => img !== image)
//     }));
//   };

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
//       <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
//         <div className="p-6">
//           <div className="flex justify-between items-start mb-6">
//             <h2 className="text-2xl font-bold text-gray-900">
//               {room ? 'Edit Room' : 'Create New Room'}
//             </h2>
//             <button
//               onClick={onCancel}
//               className="text-gray-400 hover:text-gray-600 text-2xl"
//             >
//               ×
//             </button>
//           </div>

//           <form onSubmit={handleSubmit} className="space-y-6">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Room Type *
//                 </label>
//                 <input
//                   type="text"
//                   name="room_type"
//                   value={formData.room_type}
//                   onChange={handleChange}
//                   required
//                   placeholder="e.g., Deluxe Suite, Standard Room"
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Price per Night ($) *
//                 </label>
//                 <input
//                   type="number"
//                   name="price_per_night"
//                   value={formData.price_per_night}
//                   onChange={handleChange}
//                   required
//                   min="0"
//                   step="0.01"
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Capacity (guests) *
//                 </label>
//                 <input
//                   type="number"
//                   name="capacity"
//                   value={formData.capacity}
//                   onChange={handleChange}
//                   required
//                   min="1"
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div>
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     name="is_available"
//                     checked={formData.is_available}
//                     onChange={handleChange}
//                     className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
//                   />
//                   <span className="text-sm font-medium text-gray-700">Available for Booking</span>
//                 </label>
//               </div>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Description *
//               </label>
//               <textarea
//                 name="description"
//                 value={formData.description}
//                 onChange={handleChange}
//                 required
//                 rows="3"
//                 placeholder="Describe the room features, view, etc."
//                 className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Amenities
//               </label>
//               <div className="flex gap-2 mb-2">
//                 <input
//                   type="text"
//                   value={newAmenity}
//                   onChange={(e) => setNewAmenity(e.target.value)}
//                   placeholder="Add amenity (e.g., WiFi, TV, AC)"
//                   className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//                 <button
//                   type="button"
//                   onClick={addAmenity}
//                   className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
//                 >
//                   Add
//                 </button>
//               </div>
//               <div className="flex flex-wrap gap-2">
//                 {formData.amenities.map((amenity, index) => (
//                   <span
//                     key={index}
//                     className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
//                   >
//                     {amenity}
//                     <button
//                       type="button"
//                       onClick={() => removeAmenity(amenity)}
//                       className="text-blue-600 hover:text-blue-800"
//                     >
//                       ×
//                     </button>
//                   </span>
//                 ))}
//               </div>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Room Images
//               </label>
//               <div className="flex gap-2 mb-2">
//                 <input
//                   type="url"
//                   value={newImage}
//                   onChange={(e) => setNewImage(e.target.value)}
//                   placeholder="Add image URL"
//                   className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//                 <button
//                   type="button"
//                   onClick={addImage}
//                   className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
//                 >
//                   Add
//                 </button>
//               </div>
//               <div className="space-y-2">
//                 {formData.images.map((image, index) => (
//                   <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
//                     <img src={image} alt="Room" className="w-16 h-16 object-cover rounded" />
//                     <span className="flex-1 text-sm text-gray-600 truncate">{image}</span>
//                     <button
//                       type="button"
//                       onClick={() => removeImage(image)}
//                       className="text-red-600 hover:text-red-800"
//                     >
//                       Remove
//                     </button>
//                   </div>
//                 ))}
//               </div>
//             </div>

//             <div className="flex gap-4 pt-6 border-t">
//               <button
//                 type="button"
//                 onClick={onCancel}
//                 className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
//               >
//                 {room ? 'Update Room' : 'Create Room'}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// // PackageForm Component
// const PackageForm = ({ package: pkg, formData, setFormData, onSave, onCancel }) => {
//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: type === 'checkbox' ? checked : value
//     }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();

//     const packageData = {
//       ...formData,
//       inclusions: typeof formData.inclusions === 'string' 
//         ? formData.inclusions.split(',').map(item => item.trim()).filter(item => item)
//         : formData.inclusions
//     };

//     onSave(packageData);
//   };

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
//       <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
//         <div className="p-6">
//           <div className="flex justify-between items-start mb-6">
//             <h2 className="text-2xl font-bold text-gray-900">
//               {pkg ? 'Edit Package' : 'Create New Package'}
//             </h2>
//             <button
//               onClick={onCancel}
//               className="text-gray-400 hover:text-gray-600 text-2xl"
//             >
//               ×
//             </button>
//           </div>

//           <form onSubmit={handleSubmit} className="space-y-6">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div className="md:col-span-2">
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Package Name *
//                 </label>
//                 <input
//                   type="text"
//                   name="package_name"
//                   value={formData.package_name}
//                   onChange={handleChange}
//                   required
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Price ($) *
//                 </label>
//                 <input
//                   type="number"
//                   name="price"
//                   value={formData.price}
//                   onChange={handleChange}
//                   required
//                   min="0"
//                   step="0.01"
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Duration (Nights) *
//                 </label>
//                 <input
//                   type="number"
//                   name="duration_nights"
//                   value={formData.duration_nights}
//                   onChange={handleChange}
//                   required
//                   min="1"
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Room Type *
//                 </label>
//                 <input
//                   type="text"
//                   name="room_type"
//                   value={formData.room_type}
//                   onChange={handleChange}
//                   required
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Max Guests *
//                 </label>
//                 <input
//                   type="number"
//                   name="max_guests"
//                   value={formData.max_guests}
//                   onChange={handleChange}
//                   required
//                   min="1"
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div className="md:col-span-2">
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Description *
//                 </label>
//                 <textarea
//                   name="description"
//                   value={formData.description}
//                   onChange={handleChange}
//                   required
//                   rows="3"
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div className="md:col-span-2">
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Inclusions
//                 </label>
//                 <textarea
//                   name="inclusions"
//                   value={formData.inclusions}
//                   onChange={handleChange}
//                   placeholder="Enter inclusions, separated by commas"
//                   rows="3"
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div className="md:col-span-2">
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Image URL
//                 </label>
//                 <input
//                   type="url"
//                   name="image_url"
//                   value={formData.image_url}
//                   onChange={handleChange}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div>
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     name="is_active"
//                     checked={formData.is_active}
//                     onChange={handleChange}
//                     className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
//                   />
//                   <span className="text-sm font-medium text-gray-700">Active Package</span>
//                 </label>
//               </div>
//             </div>

//             <div className="flex gap-4 pt-6 border-t">
//               <button
//                 type="button"
//                 onClick={onCancel}
//                 className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
//               >
//                 {pkg ? 'Update Package' : 'Create Package'}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default HotelManagerDashboard;

import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { hotelBookingAPI, providerBookingAPI } from '../../services/api';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserIcon,
  CalendarIcon,
  HomeIcon,
  ClockIcon,
  CurrencyDollarIcon,
  PhotoIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';

const GalleryManager = () => <div>Gallery Manager Component</div>;

const HotelManagerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showBookingDetails, setShowBookingDetails] = useState(false);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showRoomDetails, setShowRoomDetails] = useState(false);
  const [showRoomViewModal, setShowRoomViewModal] = useState(false);

  // Package state
  const [showPackageForm, setShowPackageForm] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [showPackageDetails, setShowPackageDetails] = useState(false);
  const [packageFormData, setPackageFormData] = useState({
    package_name: '',
    description: '',
    price: '',
    duration_nights: '',
    inclusions: '',
    room_type: '',
    max_guests: '',
    is_active: true,
    image_url: ''
  });

  // Image upload state
  const [imageUpload, setImageUpload] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [roomImageUpload, setRoomImageUpload] = useState(null);
  const [roomImageUploading, setRoomImageUploading] = useState(false);

  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    checkedInGuests: 0,
    totalRevenue: 0
  });

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings();
    } else if (activeTab === 'rooms') {
      fetchRooms();
    } else if (activeTab === 'packages') {
      fetchPackages();
    }
  }, [activeTab, selectedStatus]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};
      const response = await hotelBookingAPI.getManagerBookings(params);

      if (response.success) {
        setBookings(response.data.bookings);
        calculateStats(response.data.bookings);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await api.roomManagement.getMyRooms();

      if (response.success) {
        setRooms(response.data.rooms || []);
      } else {
        toast.error(response.message || 'Failed to fetch rooms');
        setRooms([]);
      }
    } catch (error) {
      console.error('Error fetching rooms:', error);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };



  // In your frontend fetchPackages function
  const fetchPackages = async () => {
    try {
      setLoading(true);
      const response = await api.get('/packages/my');

      if (response.success) {
        setPackages(response.data.packages || []);
      } else {
        toast.error(response.message || 'Failed to fetch packages');
        setPackages([]);
      }
    } catch (error) {
      console.error('Error fetching packages:', error);
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  // const fetchPackages = async () => {
  //   try {
  //     setLoading(true);
  //     const response = await api.get('/packages/my');

  //     if (response.success) {
  //       setPackages(response.data.packages || []);
  //     } else {
  //       toast.error(response.message || 'Failed to fetch packages');
  //       setPackages([]);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching packages:', error);
  //     setPackages([]);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const fetchPackages = async () => {
  //   try {
  //     setLoading(true);
  //     const response = await api.get('/packages/my'); // This should now match the backend route

  //     if (response.success) {
  //       setPackages(response.data.packages || []);
  //     } else {
  //       toast.error(response.message || 'Failed to fetch packages');
  //       setPackages([]);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching packages:', error);
  //     setPackages([]);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const calculateStats = (bookingsList) => {
    const stats = {
      totalBookings: bookingsList.length,
      pendingBookings: bookingsList.filter(b => b.status === 'pending').length,
      confirmedBookings: bookingsList.filter(b => b.status === 'confirmed').length,
      checkedInGuests: bookingsList.filter(b => b.status === 'checked_in').length,
      totalRevenue: bookingsList
        .filter(b => ['confirmed', 'checked_in', 'checked_out'].includes(b.status))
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
      const token = localStorage.getItem('token');
      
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

  const handleRoomImageUpload = async (file) => {
    if (!file) return '';

    const formData = new FormData();
    formData.append('service_image', file);

    try {
      setRoomImageUploading(true);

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
      setRoomImageUploading(false);
    }
  };

  const handleAcceptBooking = async (bookingId) => {
    if (!confirm('Accept this booking?')) return;

    try {
      const response = await hotelBookingAPI.updateStatus(bookingId, {
        status: 'confirmed',
        manager_response: 'Booking confirmed! We look forward to hosting you.'
      });

      if (response.success) {
        toast.success('Booking accepted successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error accepting booking:', error);
      toast.error('Failed to accept booking');
    }
  };

  const handleRejectBooking = async (bookingId) => {
    const reason = prompt('Please enter reason for rejection:');
    if (!reason) return;

    try {
      const response = await hotelBookingAPI.updateStatus(bookingId, {
        status: 'rejected',
        manager_response: reason
      });

      if (response.success) {
        toast.success('Booking rejected');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error rejecting booking:', error);
      toast.error('Failed to reject booking');
    }
  };

  const handleCheckIn = async (bookingId) => {
    if (!confirm('Check in this guest?')) return;

    try {
      const response = await hotelBookingAPI.checkIn(bookingId);

      if (response.success) {
        toast.success('Guest checked in successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error checking in:', error);
      toast.error('Failed to check in guest');
    }
  };

  const handleCheckOut = async (bookingId) => {
    const extraCharges = prompt('Enter extra charges (if any, or 0):');
    if (extraCharges === null) return;

    try {
      const response = await hotelBookingAPI.checkOut(bookingId, {
        extra_charges: parseFloat(extraCharges) || 0
      });

      if (response.success) {
        toast.success('Guest checked out successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error checking out:', error);
      toast.error('Failed to check out guest');
    }
  };

  const viewBookingDetails = async (bookingId) => {
    try {
      const response = await hotelBookingAPI.getBookingDetails(bookingId);
      if (response.success) {
        setSelectedBooking(response.data.booking);
        setShowBookingDetails(true);
      }
    } catch (error) {
      console.error('Error fetching booking details:', error);
      toast.error('Failed to load booking details');
    }
  };

  const getStatusBadgeClass = (status) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
    switch (status) {
      case 'pending':
        return `${baseClass} bg-yellow-100 text-yellow-800`;
      case 'confirmed':
        return `${baseClass} bg-green-100 text-green-800`;
      case 'checked_in':
        return `${baseClass} bg-purple-100 text-purple-800`;
      case 'checked_out':
        return `${baseClass} bg-blue-100 text-blue-800`;
      case 'cancelled':
      case 'rejected':
      case 'no_show':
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

  const filteredBookings = bookings.filter(booking =>
    booking.tourist_id?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.booking_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.primary_guest?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPackages = packages.filter(pkg =>
    (pkg.name || pkg.package_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pkg.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pkg.room_type || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Room Management
  const handleCreateRoom = () => {
    setSelectedRoom(null);
    setShowRoomForm(true);
  };

  const handleEditRoom = (room) => {
    setSelectedRoom(room);
    setShowRoomForm(true);
  };

  const handleDeleteRoom = async (roomId) => {
    if (!confirm('Are you sure you want to delete this room?')) return;

    try {
      const response = await api.roomManagement.deleteRoom(roomId);
      if (response.success) {
        toast.success('Room deleted successfully!');
        fetchRooms();
      }
    } catch (error) {
      console.error('Error deleting room:', error);
      toast.error('Failed to delete room');
    }
  };

  const viewRoomDetails = (room) => {
    setSelectedRoom(room);
    setShowRoomDetails(true);
  };

  const handleViewRoom = (room) => {
    setSelectedRoom(room);
    setShowRoomViewModal(true);
  };

  const handleSaveRoom = async (roomData) => {
    try {
      setLoading(true);
      const userData = JSON.parse(localStorage.getItem('user'));

      const roomPayload = {
        ...roomData,
        manager_id: userData?.id || userData?._id
      };

      let response;
      if (selectedRoom) {
        response = await api.roomManagement.updateRoom(selectedRoom._id, roomPayload);
      } else {
        response = await api.roomManagement.createRoom(roomPayload);
      }

      if (response.success) {
        toast.success(`Room ${selectedRoom ? 'updated' : 'created'} successfully!`);
        fetchRooms();
        setShowRoomForm(false);
        setSelectedRoom(null);
      } else {
        toast.error(response.message || `Failed to ${selectedRoom ? 'update' : 'create'} room`);
      }
    } catch (error) {
      console.error('Error saving room:', error);
      toast.error(error.message || `Failed to ${selectedRoom ? 'update' : 'create'} room`);
    } finally {
      setLoading(false);
    }
  };

  // Package Management
  const viewPackageDetails = (pkg) => {
    setSelectedPackage(pkg);
    setShowPackageDetails(true);
  };

  const handleEditPackage = (pkg) => {
    setSelectedPackage(pkg);
    setPackageFormData({
      package_name: pkg.name || pkg.package_name || '',
      description: pkg.description || '',
      price: pkg.price || '',
      duration_nights: pkg.duration || pkg.duration_nights || '',
      inclusions: Array.isArray(pkg.inclusions) ? pkg.inclusions.join(', ') : pkg.inclusions || '',
      room_type: pkg.room_type || '',
      max_guests: pkg.max_guests || '',
      is_active: pkg.is_active !== undefined ? pkg.is_active : true,
      image_url: pkg.image_url || ''
    });
    setShowPackageForm(true);
  };

  // const handleDeletePackage = async (packageId) => {
  //   if (!confirm('Are you sure you want to delete this package?')) return;

  //   try {
  //     const response = await api.delete(`/packages/delete/${packageId}`);
  //     if (response.success) {
  //       toast.success('Package deleted successfully!');
  //       fetchPackages();
  //     } else {
  //       toast.error(response.message || 'Failed to delete package');
  //     }
  //   } catch (error) {
  //     console.error('Error deleting package:', error);
  //     toast.error('Failed to delete package');
  //   }
  // };

  const handleDeletePackage = async (packageId) => {
    if (!confirm('Are you sure you want to delete this package?')) return;

    try {
      const response = await api.delete(`/packages/delete/${packageId}`);
      if (response.success) {
        toast.success('Package deleted successfully!');
        fetchPackages();
      } else {
        toast.error(response.message || 'Failed to delete package');
      }
    } catch (error) {
      console.error('Error deleting package:', error);
      toast.error('Failed to delete package');
    }
  };

  const downloadReport = async () => {
    try {
      const params = {
        start_date: '2024-01-01',
        end_date: new Date().toISOString().split('T')[0]
      };

      await api.reports.downloadHotelManagerReportPDF(params);
    } catch (error) {
      console.error('Error downloading report:', error);
      toast.error('Failed to download report');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Hotel Manager Dashboard</h1>
        <p className="text-gray-600">Manage your hotel bookings, rooms, and packages</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalBookings}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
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
            <ClockIcon className="w-12 h-12 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Confirmed</p>
              <p className="text-3xl font-bold text-green-600">{stats.confirmedBookings}</p>
            </div>
            <CheckCircleIcon className="w-12 h-12 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Checked In</p>
              <p className="text-3xl font-bold text-purple-600">{stats.checkedInGuests}</p>
            </div>
            <ArrowRightOnRectangleIcon className="w-12 h-12 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Revenue</p>
              <p className="text-2xl font-bold text-orange-600">${stats.totalRevenue.toFixed(2)}</p>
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
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              Bookings
            </button>
            <button
              onClick={() => setActiveTab('rooms')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'rooms'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              Rooms Management
            </button>
            <button
              onClick={() => setActiveTab('packages')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'packages'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              Packages
            </button>
            {/* <button
              onClick={() => setActiveTab('calendar')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'calendar'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              Calendar
            </button> */}
            {/* <button
              onClick={() => setActiveTab('gallery')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'gallery'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              <PhotoIcon className="w-4 h-4 inline mr-2" />
              Gallery
            </button> */}
          </nav>
        </div>
      </div>

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search bookings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <button
                onClick={downloadReport}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2 whitespace-nowrap"
              >
                📊 Income Report
              </button>

              <div className="flex gap-2 overflow-x-auto">
                {['all', 'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setSelectedStatus(status)}
                    className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${selectedStatus === status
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-in</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-out</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guests</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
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
                              {booking.primary_guest?.name || booking.tourist_id?.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {booking.primary_guest?.email || booking.tourist_id?.email}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(booking.check_in_date)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(booking.check_out_date)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {booking.number_of_guests}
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
                                  className="px-3 py-1 bg-purple-500 text-white text-xs rounded-lg hover:bg-purple-600"
                                  title="Check In"
                                >
                                  Check In
                                </button>
                              )}
                              {booking.status === 'checked_in' && (
                                <button
                                  onClick={() => handleCheckOut(booking._id)}
                                  className="px-3 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600"
                                  title="Check Out"
                                >
                                  Check Out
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

      {/* Rooms Management Tab */}
      {activeTab === 'rooms' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">Manage Rooms</h2>
            <button
              onClick={handleCreateRoom}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Add Room
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : rooms.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <div className="mb-4">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No rooms yet</h3>
                <p className="text-gray-500 mb-4">Create your first room to start managing bookings</p>
                <button
                  onClick={handleCreateRoom}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                >
                  Create Room
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                {rooms.map((room) => (
                  <div key={room._id} className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                    {room.images && room.images[0] && (
                      <img
                        src={room.images[0]}
                        alt={room.room_type}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{room.room_type}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${room.is_available
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                          }`}>
                          {room.is_available ? 'Available' : 'Occupied'}
                        </span>
                      </div>

                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{room.description}</p>

                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm text-gray-500">
                          Capacity: {room.capacity} guests
                        </span>
                        <span className="text-lg font-bold text-orange-600">
                          ${room.price_per_night}/night
                        </span>
                      </div>

                      {room.amenities && room.amenities.length > 0 && (
                        <div className="mb-3">
                          <div className="flex flex-wrap gap-1">
                            {room.amenities.slice(0, 3).map((amenity, index) => (
                              <span key={index} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                                {amenity}
                              </span>
                            ))}
                            {room.amenities.length > 3 && (
                              <span className="text-xs text-gray-500">+{room.amenities.length - 3} more</span>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewRoom(room)}
                          className="flex-1 px-3 py-2 bg-purple-500 text-white text-sm rounded-lg hover:bg-purple-600 flex items-center justify-center gap-1"
                        >
                          <EyeIcon className="w-4 h-4" />
                          View
                        </button>
                        <button
                          onClick={() => handleEditRoom(room)}
                          className="flex-1 px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 flex items-center justify-center gap-1"
                        >
                          <PencilIcon className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteRoom(room._id)}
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

{/* Packages Management Tab */}
{activeTab === 'packages' && (
  <div className="space-y-6">
    {/* Header */}
    <div className="flex justify-between items-center">
      <h2 className="text-xl font-bold text-gray-900">Manage Packages</h2>
      <button
        onClick={() => {
          setSelectedPackage(null);
          setPackageFormData({
            package_name: '',
            description: '',
            price: '',
            duration_nights: '',
            inclusions: '',
            room_type: '',
            max_guests: '',
            is_active: true,
            image_url: ''
          });
          setShowPackageForm(true);
        }}
        className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
      >
        <PlusIcon className="w-5 h-5" />
        Add Package
      </button>
    </div>

    {/* Search Bar */}
    <div className="bg-white rounded-xl shadow-sm p-4">
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search packages by name, room type, or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
        />
      </div>
    </div>

    {/* Packages Grid */}
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      ) : filteredPackages.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <div className="mb-4">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m-9 7a9 9 0 1118 0H3z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No packages found</h3>
          <p className="text-gray-500 mb-4">Create your first package to start managing offers</p>
          <button
            onClick={() => {
              setSelectedPackage(null);
              setPackageFormData({
                package_name: '',
                description: '',
                price: '',
                duration_nights: '',
                inclusions: '',
                room_type: '',
                max_guests: '',
                is_active: true,
                image_url: ''
              });
              setShowPackageForm(true);
            }}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Create Package
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          {filteredPackages.map((pkg) => {
            // Determine the correct image source
            const imageSrc =
              Array.isArray(pkg.image) && pkg.image.length > 0
                ? pkg.image[0]
                : Array.isArray(pkg.images) && pkg.images.length > 0
                ? pkg.images[0]
                : pkg.image_url || '';

            return (
              <div
                key={pkg._id}
                className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
              >
                {imageSrc ? (
                  <img
                    src={imageSrc}
                    alt={pkg.name || pkg.package_name}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
                    No Image
                  </div>
                )}

                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {pkg.name || pkg.package_name}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        pkg.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {pkg.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{pkg.description}</p>

                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500">Room Type:</span>
                    <span className="font-medium capitalize">{pkg.room_type}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500">Duration:</span>
                    <span className="font-medium">
                      {pkg.duration || pkg.duration_nights} nights
                    </span>
                  </div>
                  <div className="flex justify-between text-sm mb-4">
                    <span className="text-gray-500">Max Guests:</span>
                    <span className="font-medium">{pkg.max_guests} people</span>
                  </div>

                  <p className="text-2xl font-bold text-orange-600 mb-4">
                    ${parseFloat(pkg.price || 0).toFixed(2)}
                  </p>

                  <div className="flex gap-2">
                    <button
                      onClick={() => viewPackageDetails(pkg)}
                      className="flex-1 px-3 py-2 bg-purple-500 text-white text-sm rounded-lg hover:bg-purple-600 flex items-center justify-center gap-1"
                    >
                      <EyeIcon className="w-4 h-4" />
                      View
                    </button>
                    <button
                      onClick={() => handleEditPackage(pkg)}
                      className="flex-1 px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 flex items-center justify-center gap-1"
                    >
                      <PencilIcon className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeletePackage(pkg._id)}
                      className="px-3 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 flex items-center justify-center"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  </div>
)}


      {/* Calendar Tab */}
      {activeTab === 'calendar' && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold mb-6">Booking Calendar</h2>
          <p className="text-gray-500 text-center py-8">
            Calendar view of all bookings
            <br />
            <span className="text-sm">Visual representation of check-ins and check-outs</span>
          </p>
        </div>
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
              <h2 className="text-2xl font-bold">Booking Details</h2>
              <button
                onClick={() => setShowBookingDetails(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Booking Number</label>
                  <p className="text-lg font-semibold">{selectedBooking.booking_number}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Confirmation Code</label>
                  <p className="text-lg font-semibold">{selectedBooking.confirmation_code}</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Guest Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Name</label>
                    <p>{selectedBooking.primary_guest?.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Phone</label>
                    <p>{selectedBooking.primary_guest?.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <p>{selectedBooking.primary_guest?.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Number of Guests</label>
                    <p>{selectedBooking.number_of_guests} ({selectedBooking.number_of_adults} adults, {selectedBooking.number_of_children} children)</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Stay Details</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Check-in</label>
                    <p>{formatDate(selectedBooking.check_in_date)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Check-out</label>
                    <p>{formatDate(selectedBooking.check_out_date)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nights</label>
                    <p>{selectedBooking.number_of_nights}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span>Room Charges</span>
                  <span className="font-semibold">${selectedBooking.room_charges?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Service Charges</span>
                  <span className="font-semibold">${selectedBooking.service_charges?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Tax</span>
                  <span className="font-semibold">${selectedBooking.tax?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-lg font-bold text-orange-600">${selectedBooking.total_amount?.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => setShowBookingDetails(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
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
                {selectedBooking.status === 'checked_in' && (
                  <button
                    onClick={() => {
                      handleCheckOut(selectedBooking._id);
                      setShowBookingDetails(false);
                    }}
                    className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    Check Out
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Room Form Modal */}
      {showRoomForm && (
        <RoomForm
          room={selectedRoom}
          onSave={handleSaveRoom}
          onCancel={() => setShowRoomForm(false)}
          roomImageUpload={roomImageUpload}
          setRoomImageUpload={setRoomImageUpload}
          roomImageUploading={roomImageUploading}
          handleRoomImageUpload={handleRoomImageUpload}
        />
      )}

      {/* Package Form Modal */}
      {showPackageForm && (
        <PackageForm
          package={selectedPackage}
          formData={packageFormData}
          setFormData={setPackageFormData}
          imageUpload={imageUpload}
          setImageUpload={setImageUpload}
          imageUploading={imageUploading}
          handleImageUpload={handleImageUpload}
          // onSave={async (packageData) => {
          //   try {
          //     setLoading(true);
          //     const userData = JSON.parse(localStorage.getItem('user'));

          //     // Map frontend fields to backend model fields
          //     const packagePayload = {
          //       name: packageData.package_name,
          //       duration: packageData.duration_nights,
          //       hotel_id: userData?.id || userData?._id,
          //       description: packageData.description,
          //       price: packageData.price,
          //       inclusions: packageData.inclusions,
          //       room_type: packageData.room_type,
          //       max_guests: packageData.max_guests,
          //       is_active: packageData.is_active,
          //       image_url: packageData.image_url
          //     };

          //     let response;
          //     if (selectedPackage) {
          //       response = await api.put(`/packages/edit/${selectedPackage._id}`, packagePayload);
          //     } else {
          //       response = await api.packageManagement.createPackage(packagePayload);
          //     }

          //     if (response.success) {
          //       toast.success(`Package ${selectedPackage ? 'updated' : 'created'} successfully!`);
          //       setShowPackageForm(false);
          //       fetchPackages();
          //     } else {
          //       toast.error(response.message || `Failed to ${selectedPackage ? 'update' : 'create'} package`);
          //     }
          //   } catch (error) {
          //     console.error('Error saving package:', error);
          //     toast.error(error.message || 'Failed to save package');
          //   } finally {
          //     setLoading(false);
          //   }
          // }}
          onSave={async (packageData) => {
            try {
              setLoading(true);
              const userData = JSON.parse(localStorage.getItem('user'));

              const packagePayload = {
                name: packageData.package_name,
                duration: packageData.duration_nights,
                manager_id: userData?.id || userData?._id,
                description: packageData.description,
                price: packageData.price,
                inclusions: packageData.inclusions,
                room_type: packageData.room_type,
                max_guests: packageData.max_guests,
                is_active: packageData.is_active,
                image_url: packageData.image_url
              };

              let response;
              if (selectedPackage) {
                response = await api.put(`/packages/edit/${selectedPackage._id}`, packagePayload);
              } else {
                response = await api.post('/packages/create', packagePayload);
              }

              if (response.success) {
                toast.success(`Package ${selectedPackage ? 'updated' : 'created'} successfully!`);
                setShowPackageForm(false);
                fetchPackages();
              } else {
                toast.error(response.message || `Failed to ${selectedPackage ? 'update' : 'create'} package`);
              }
            } catch (error) {
              console.error('Error saving package:', error);
              toast.error(error.message || 'Failed to save package');
            } finally {
              setLoading(false);
            }
          }}
          onCancel={() => setShowPackageForm(false)}
        />
      )}

      {/* Package Details Modal */}
      {showPackageDetails && selectedPackage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold">Package Details</h2>
              <button
                onClick={() => setShowPackageDetails(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              {selectedPackage.image_url && (
                <div className="mb-4">
                  <img
                    src={selectedPackage.image_url}
                    alt={selectedPackage.name || selectedPackage.package_name}
                    className="w-full h-64 object-cover rounded-lg"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Package Name</label>
                  <p className="text-lg font-semibold">{selectedPackage.name || selectedPackage.package_name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <p>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${selectedPackage.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                      {selectedPackage.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Description</label>
                <p className="mt-1 text-gray-700">{selectedPackage.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Price</label>
                  <p className="text-2xl font-bold text-orange-600">
                    ${parseFloat(selectedPackage.price || 0).toFixed(2)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Duration</label>
                  <p className="text-lg font-semibold">{selectedPackage.duration || selectedPackage.duration_nights} nights</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Max Guests</label>
                  <p className="text-lg font-semibold">{selectedPackage.max_guests} people</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Room Type</label>
                <p className="mt-1 text-lg capitalize">{selectedPackage.room_type}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Inclusions</label>
                <div className="mt-2">
                  {Array.isArray(selectedPackage.inclusions) ? (
                    <ul className="list-disc list-inside space-y-1">
                      {selectedPackage.inclusions.map((inclusion, index) => (
                        <li key={index} className="text-gray-700">{inclusion}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-700">{selectedPackage.inclusions}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => setShowPackageDetails(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowPackageDetails(false);
                    handleEditPackage(selectedPackage);
                  }}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Edit Package
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Room View Modal */}
      {showRoomViewModal && selectedRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold">Room Details</h2>
              <button
                onClick={() => setShowRoomViewModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              {/* Room Images */}
              {selectedRoom.images && selectedRoom.images.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Room Images</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {selectedRoom.images.map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`Room image ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Room Type</label>
                  <p className="text-lg font-semibold capitalize">{selectedRoom.room_type}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Location</label>
                  <p className="text-lg font-semibold">{selectedRoom.location}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Price per Night</label>
                  <p className="text-2xl font-bold text-orange-600">
                    ${parseFloat(selectedRoom.price_per_night || 0).toFixed(2)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Capacity</label>
                  <p className="text-lg font-semibold">{selectedRoom.capacity} guests</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Availability Status</label>
                  <p>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      selectedRoom.is_available 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedRoom.is_available ? 'Available' : 'Occupied'}
                    </span>
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Room ID</label>
                  <p className="text-sm font-mono text-gray-600">{selectedRoom._id}</p>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-sm font-medium text-gray-500">Description</label>
                <p className="mt-1 text-gray-700 leading-relaxed">{selectedRoom.description}</p>
              </div>

              {/* Amenities */}
              {selectedRoom.amenities && selectedRoom.amenities.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Amenities</label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedRoom.amenities.map((amenity, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Availability Schedule */}
              {selectedRoom.availability && selectedRoom.availability.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Availability Schedule</label>
                  <div className="mt-2">
                    {selectedRoom.availability.map((slot, index) => (
                      <div key={index} className="text-sm text-gray-600 mb-1">
                        {slot.start_date} to {slot.end_date}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <label className="text-sm font-medium text-gray-500">Created At</label>
                  <p className="text-sm text-gray-600">
                    {new Date(selectedRoom.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Last Updated</label>
                  <p className="text-sm text-gray-600">
                    {new Date(selectedRoom.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => setShowRoomViewModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowRoomViewModal(false);
                    handleEditRoom(selectedRoom);
                  }}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Edit Room
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Room Form Component
const RoomForm = ({ room, onSave, onCancel, roomImageUpload, setRoomImageUpload, roomImageUploading, handleRoomImageUpload }) => {
  const [formData, setFormData] = useState({
    room_type: room?.room_type || 'single',
    location: room?.location || '',
    description: room?.description || '',
    price_per_night: room?.price_per_night || '',
    capacity: room?.capacity || '',
    amenities: room?.amenities || [],
    images: room?.images || [],
    is_available: room?.is_available !== undefined ? room.is_available : true
  });

  const [newAmenity, setNewAmenity] = useState('');
  const [newImage, setNewImage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    let updatedFormData = { ...formData };
    
    // Handle image upload if a file is selected
    if (roomImageUpload) {
      const imageUrl = await handleRoomImageUpload(roomImageUpload);
      if (imageUrl) {
        updatedFormData = {
          ...updatedFormData,
          images: [...updatedFormData.images, imageUrl]
        };
      }
    }
    
    onSave(updatedFormData);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const addAmenity = () => {
    if (newAmenity.trim() && !formData.amenities.includes(newAmenity.trim())) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, newAmenity.trim()]
      }));
      setNewAmenity('');
    }
  };

  const removeAmenity = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter(a => a !== amenity)
    }));
  };

  const addImage = () => {
    if (newImage.trim() && !formData.images.includes(newImage.trim())) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, newImage.trim()]
      }));
      setNewImage('');
    }
  };

  const removeImage = (image) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter(img => img !== image)
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {room ? 'Edit Room' : 'Create New Room'}
            </h2>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Room Type *
                </label>
                <select
                  name="room_type"
                  value={formData.room_type}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="single">Single</option>
                  <option value="double">Double</option>
                  <option value="suite">Suite</option>
                  <option value="deluxe">Deluxe</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price per Night ($) *
                </label>
                <input
                  type="number"
                  name="price_per_night"
                  value={formData.price_per_night}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
              {/* Add location field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  placeholder="e.g., New York, Beach Front"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Capacity (guests) *
                </label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="is_available"
                    checked={formData.is_available}
                    onChange={handleChange}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Available for Booking</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="3"
                placeholder="Describe the room features, view, etc."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amenities
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newAmenity}
                  onChange={(e) => setNewAmenity(e.target.value)}
                  placeholder="Add amenity (e.g., WiFi, TV, AC)"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="button"
                  onClick={addAmenity}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.amenities.map((amenity, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {amenity}
                    <button
                      type="button"
                      onClick={() => removeAmenity(amenity)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Room Images
              </label>
              
              {/* File Upload Section */}
              <div className="mb-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setRoomImageUpload(e.target.files[0])}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                />
                {roomImageUpload && (
                  <div className="mt-2 flex items-center space-x-4">
                    <img
                      src={URL.createObjectURL(roomImageUpload)}
                      alt="Preview"
                      className="w-20 h-20 object-cover rounded-lg border"
                    />
                    <button
                      type="button"
                      onClick={() => setRoomImageUpload(null)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove File
                    </button>
                  </div>
                )}
              </div>

              {/* URL Input Section */}
              <div className="flex gap-2 mb-2">
                <input
                  type="url"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  placeholder="Add image URL"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="button"
                  onClick={addImage}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                >
                  Add URL
                </button>
              </div>
              <div className="space-y-2">
                {formData.images.map((image, index) => (
                  <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                    <img src={image} alt="Room" className="w-16 h-16 object-cover rounded" />
                    <span className="flex-1 text-sm text-gray-600 truncate">{image}</span>
                    <button
                      type="button"
                      onClick={() => removeImage(image)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-6 border-t">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={roomImageUploading}
                className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {roomImageUploading ? 'Uploading...' : (room ? 'Update Room' : 'Create Room')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// PackageForm Component
const PackageForm = ({ package: pkg, formData, setFormData, onSave, onCancel, imageUpload, setImageUpload, imageUploading, handleImageUpload }) => {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let imageUrl = formData.image_url;
    
    // Handle image upload if a file is selected
    if (imageUpload) {
      imageUrl = await handleImageUpload(imageUpload);
      if (!imageUrl) {
        return; // Stop if image upload failed
      }
    }

    const packageData = {
      ...formData,
      image_url: imageUrl,
      inclusions: typeof formData.inclusions === 'string'
        ? formData.inclusions.split(',').map(item => item.trim()).filter(item => item)
        : formData.inclusions
    };

    onSave(packageData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {pkg ? 'Edit Package' : 'Create New Package'}
            </h2>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Package Name *
                </label>
                <input
                  type="text"
                  name="package_name"
                  value={formData.package_name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price ($) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (Nights) *
                </label>
                <input
                  type="number"
                  name="duration_nights"
                  value={formData.duration_nights}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Room Type *
                </label>
                <input
                  type="text"
                  name="room_type"
                  value={formData.room_type}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Guests *
                </label>
                <input
                  type="number"
                  name="max_guests"
                  value={formData.max_guests}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Inclusions
                </label>
                <textarea
                  name="inclusions"
                  value={formData.inclusions}
                  onChange={handleChange}
                  placeholder="Enter inclusions, separated by commas"
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Package Image
                </label>
                <div className="space-y-4">
                  {(formData.image_url || imageUpload) && (
                    <div className="flex items-center space-x-4">
                      <img
                        src={imageUpload ? URL.createObjectURL(imageUpload) : formData.image_url}
                        alt="Preview"
                        className="w-20 h-20 object-cover rounded-lg border"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, image_url: '' });
                          setImageUpload(null);
                        }}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove Image
                      </button>
                    </div>
                  )}
                  <div className="flex space-x-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setImageUpload(e.target.files[0])}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                    />
                    <span className="text-gray-400">or</span>
                    <input
                      type="url"
                      name="image_url"
                      value={formData.image_url}
                      onChange={handleChange}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                      placeholder="Enter image URL"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Active Package</span>
                </label>
              </div>
            </div>

            <div className="flex gap-4 pt-6 border-t">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={imageUploading}
                className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {imageUploading ? 'Uploading...' : (pkg ? 'Update Package' : 'Create Package')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HotelManagerDashboard;