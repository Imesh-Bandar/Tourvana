import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../services/api";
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
  MapIcon,
  ClockIcon,
  CurrencyDollarIcon,
  PhotoIcon,
  PlayIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";

import GalleryManager from "../../components/Provider/GalleryManager";
import PackageModal from "../../components/TourGuide/PackageModal";
import ProviderOrdersTab from "../../components/Dashboard/ProviderOrdersTab";

const TourGuideDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("bookings");
  const [bookings, setBookings] = useState([]);
  const [packages, setPackages] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showBookingDetails, setShowBookingDetails] = useState(false);
  const [showPackageModal, setShowPackageModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [isEditingPackage, setIsEditingPackage] = useState(false);
  const [showPackageViewModal, setShowPackageViewModal] = useState(false);
  const [viewingPackage, setViewingPackage] = useState(null);
  const [packageViewLoading, setPackageViewLoading] = useState(false);

  // Image upload state
  const [imageUpload, setImageUpload] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);

  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    activeTrips: 0,
    completedTrips: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    if (activeTab === "bookings") {
      fetchBookings();
    } else if (activeTab === "packages") {
      fetchPackages();
    } else if (activeTab === "gallery") {
      fetchGallery();
    }
  }, [activeTab, selectedStatus]);

  const handleImageUpload = async (file) => {
    if (!file) return "";

    const formData = new FormData();
    formData.append("service_image", file);

    try {
      setImageUploading(true);

      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:8085/api/v1/";
      const token = localStorage.getItem("auth_token");

      const response = await fetch(`${API_URL}/upload/image`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          toast.success("Image uploaded successfully!");
          return data.data.imageUrl;
        }
      }

      toast.error("Failed to upload image");
      return "";
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Failed to upload image");
      return "";
    } finally {
      setImageUploading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      // Use the correct API endpoint for tour guide bookings
      const response = await api.tourGuideBooking.getGuideBookings();

      console.log("Tour guide bookings response:", response);

      if (response && response.success) {
        // The backend returns data as an object with bookings array
        const bookingsData = response.data?.bookings || [];
        console.log(
          "Bookings data type:",
          typeof bookingsData,
          "Is array:",
          Array.isArray(bookingsData)
        );
        console.log("Bookings data:", bookingsData);
        setBookings(bookingsData);
        calculateStats(bookingsData);
      } else {
        console.error(
          "Failed to fetch bookings:",
          response?.message || "Unknown error"
        );
        setBookings([]);
        calculateStats([]);
        toast.error("Failed to load bookings. Please try again.");
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setBookings([]);
      calculateStats([]);
      toast.error(error.message || "Error loading bookings");
    } finally {
      setLoading(false);
    }
  };

  const fetchPackages = async () => {
    try {
      setLoading(true);
      if (api.tourGuide && typeof api.tourGuide.getPackages === "function") {
        const response = await api.tourGuide.getPackages();
        if (response.success) {
          setPackages(response.data.packages || []);
        }
      } else {
        const response = await api.get("/trip-packages/guide/my-packages");
        if (response.success) {
          setPackages(response.data || []);
        }
      }
    } catch (error) {
      console.error("Error fetching packages:", error);
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchGallery = async () => {
    try {
      setLoading(true);
      if (api.gallery && typeof api.gallery.getGalleryImages === "function") {
        const response = await api.gallery.getGalleryImages();
        if (response.success) {
          setGallery(response.data || []);
        } else {
          console.error("Failed to fetch gallery images:", response.message);
        }
      } else {
        const response = await api.get("/gallery/images");
        if (response.success) {
          setGallery(response.data || []);
        }
      }
    } catch (error) {
      console.error("Error fetching gallery:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (bookingsList) => {
    // Ensure bookingsList is an array
    const bookings = Array.isArray(bookingsList) ? bookingsList : [];

    const stats = {
      totalBookings: bookings.length,
      pendingBookings: bookings.filter((b) => b.status === "pending").length,
      activeTrips: bookings.filter((b) => b.status === "in_progress").length,
      completedTrips: bookings.filter((b) => b.status === "completed").length,
      totalRevenue: bookings
        .filter((b) =>
          ["confirmed", "in_progress", "completed"].includes(b.status)
        )
        .reduce((sum, b) => sum + (b.total_amount || 0), 0),
    };
    setStats(stats);
  };

  const handleAcceptBooking = async (bookingId, isCustom) => {
    let response;

    if (isCustom) {
      const quote = prompt("Enter custom quote amount:");
      const details = prompt("Enter quote details (optional):");

      if (!quote) return;

      try {
        response = await api.put(`/tours/bookings/${bookingId}/status`, {
          status: "confirmed",
          custom_quote: parseFloat(quote),
          custom_quote_details: details || "",
          guide_response: "Custom quote provided for your tour",
        });
      } catch (error) {
        console.error("Error providing quote:", error);
        toast.error("Failed to provide quote");
        return;
      }
    } else {
      if (!confirm("Accept this booking?")) return;

      try {
        response = await api.put(`/tours/bookings/${bookingId}/status`, {
          status: "confirmed",
          guide_response: "Booking confirmed! Looking forward to guiding you.",
        });
      } catch (error) {
        console.error("Error accepting booking:", error);
        toast.error("Failed to accept booking");
        return;
      }
    }

    if (response.success) {
      toast.success("Booking accepted successfully!");
      fetchBookings();
    }
  };

  const handleRejectBooking = async (bookingId) => {
    const reason = prompt("Please enter reason for rejection:");
    if (!reason) return;

    try {
      const response = await api.put(`/tours/bookings/${bookingId}/status`, {
        status: "rejected",
        guide_response: reason,
      });

      if (response.success) {
        toast.success("Booking rejected");
        fetchBookings();
      }
    } catch (error) {
      console.error("Error rejecting booking:", error);
      toast.error("Failed to reject booking");
    }
  };

  const handleStartTrip = async (bookingId) => {
    if (!confirm("Start this trip?")) return;

    try {
      const response = await api.put(`/tours/bookings/${bookingId}/start-trip`);

      if (response.success) {
        toast.success("Trip started successfully!");
        fetchBookings();
      }
    } catch (error) {
      console.error("Error starting trip:", error);
      toast.error("Failed to start trip");
    }
  };

  const handleCompleteTrip = async (bookingId) => {
    if (!confirm("Mark this trip as completed?")) return;

    try {
      const response = await api.put(
        `/tours/bookings/${bookingId}/complete-trip`
      );

      if (response.success) {
        toast.success("Trip completed successfully!");
        fetchBookings();
      }
    } catch (error) {
      console.error("Error completing trip:", error);
      toast.error("Failed to complete trip");
    }
  };

  const viewBookingDetails = async (bookingId) => {
    try {
      const response = await api.get(`/tours/bookings/${bookingId}`);
      if (response.success) {
        setSelectedBooking(response.data.booking);
        setShowBookingDetails(true);
      }
    } catch (error) {
      console.error("Error fetching booking details:", error);
      toast.error("Failed to load booking details");
    }
  };

  const getStatusBadgeClass = (status) => {
    const baseClass = "px-3 py-1 rounded-full text-xs font-semibold";
    switch (status) {
      case "pending":
        return `${baseClass} bg-yellow-100 text-yellow-800`;
      case "confirmed":
        return `${baseClass} bg-green-100 text-green-800`;
      case "in_progress":
        return `${baseClass} bg-purple-100 text-purple-800`;
      case "completed":
        return `${baseClass} bg-blue-100 text-blue-800`;
      case "cancelled":
      case "rejected":
        return `${baseClass} bg-red-100 text-red-800`;
      default:
        return `${baseClass} bg-gray-100 text-gray-800`;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const filteredBookings = (Array.isArray(bookings) ? bookings : []).filter(
    (booking) => {
      const matchesSearch =
        searchTerm === "" ||
        booking.tourist_id?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        booking.booking_id?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        selectedStatus === "all" || booking.status === selectedStatus;

      return matchesSearch && matchesStatus;
    }
  );

  // Filter packages based on search term
  const filteredPackages = (Array.isArray(packages) ? packages : []).filter(
    (pkg) =>
      searchTerm === "" ||
      pkg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pkg.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreatePackage = () => {
    setSelectedPackage(null);
    setIsEditingPackage(false);
    setShowPackageModal(true);
  };

  const handleEditPackage = (pkg) => {
    setSelectedPackage(pkg);
    setIsEditingPackage(true);
    setShowPackageModal(true);
  };

  const handleViewPackage = async (packageId) => {
    try {
      setPackageViewLoading(true);
      setShowPackageViewModal(true);

      const response = await api.get(`/trip-packages/${packageId}`);
      if (response.success) {
        setViewingPackage(response.data);
      } else {
        console.error("Failed to fetch package details:", response.message);
        toast.error("Failed to load package details");
        setShowPackageViewModal(false);
      }
    } catch (error) {
      console.error("Error fetching package details:", error);
      toast.error("Failed to load package details");
      setShowPackageViewModal(false);
    } finally {
      setPackageViewLoading(false);
    }
  };

  const handleDeletePackage = async (packageId) => {
    if (!confirm("Are you sure you want to delete this package?")) return;

    try {
      let response;
      if (api.tourGuide && typeof api.tourGuide.deletePackage === "function") {
        response = await api.tourGuide.deletePackage(packageId);
      } else {
        response = await api.delete(`/trip-packages/${packageId}`);
      }

      if (response.success) {
        toast.success("Package deleted successfully!");
        fetchPackages();
      }
    } catch (error) {
      console.error("Error deleting package:", error);
      toast.error("Failed to delete package");
    }
  };

  const handleSavePackage = async (packageData) => {
    try {
      let response;

      if (selectedPackage) {
        if (
          api.tourGuide &&
          typeof api.tourGuide.updatePackage === "function"
        ) {
          response = await api.tourGuide.updatePackage(
            selectedPackage._id,
            packageData
          );
        } else {
          response = await api.put(
            `/trip-packages/${selectedPackage._id}`,
            packageData
          );
        }
      } else {
        if (
          api.tourGuide &&
          typeof api.tourGuide.createPackage === "function"
        ) {
          response = await api.tourGuide.createPackage(packageData);
        } else {
          response = await api.post("/trip-packages", packageData);
        }
      }

      if (response.success) {
        toast.success(
          `Package ${selectedPackage ? "updated" : "created"} successfully!`
        );
        setShowPackageModal(false);
        fetchPackages();
      }
    } catch (error) {
      console.error("Error saving package:", error);
      toast.error("Failed to save package");
    }
  };

  const downloadReport = async (reportType = "bookings") => {
    try {
      setLoading(true);
      const params = {
        start_date: "2024-01-01",
        end_date: new Date().toISOString().split("T")[0],
        format: "pdf",
      };

      // Use api service directly
      const response = await api.get(`/tour-guide/reports/${reportType}`, {
        params,
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      });

      // Create a blob from the PDF stream
      const blob = new Blob([response.data], { type: "application/pdf" });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `tour_guide_${reportType}_report_${
        new Date().toISOString().split("T")[0]
      }.pdf`;

      // Trigger download
      document.body.appendChild(a);
      a.click();

      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success("Report downloaded successfully");
    } catch (error) {
      console.error("Error downloading report:", error);
      toast.error(
        "Failed to download report: " +
          (error.response?.data?.message || error.message || "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Tour Guide Dashboard
        </h1>
        <p className="text-gray-600">
          Manage your tours, packages, and bookings
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
              <p className="text-3xl font-bold text-gray-900">
                {stats.totalBookings}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">
                {stats.pendingBookings}
              </p>
            </div>
            <ClockIcon className="w-12 h-12 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Active Trips</p>
              <p className="text-3xl font-bold text-purple-600">
                {stats.activeTrips}
              </p>
            </div>
            <PlayIcon className="w-12 h-12 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Completed</p>
              <p className="text-3xl font-bold text-green-600">
                {stats.completedTrips}
              </p>
            </div>
            <CheckIcon className="w-12 h-12 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Revenue</p>
              <p className="text-2xl font-bold text-orange-600">
                ${stats.totalRevenue.toFixed(2)}
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg
                className="w-6 h-6 text-orange-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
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
              onClick={() => setActiveTab("bookings")}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "bookings"
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Bookings
            </button>
            <button
              onClick={() => setActiveTab("packages")}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "packages"
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Trip Packages
            </button>
          </nav>
        </div>
      </div>

      {/* Orders Tab - New Unified Booking System */}
      {activeTab === "orders" && <ProviderOrdersTab />}

      {/* Bookings Tab */}
      {activeTab === "bookings" && (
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

              <div className="flex gap-2">
                <button
                  onClick={() => downloadReport("bookings")}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white"></div>
                      <span>Downloading...</span>
                    </>
                  ) : (
                    <>📊 Booking Report</>
                  )}
                </button>
                <button
                  onClick={() => downloadReport("income")}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2"
                >
                  💰 Income Report
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto">
                {[
                  "all",
                  "pending",
                  "confirmed",
                  "in_progress",
                  "completed",
                  "cancelled",
                ].map((status) => (
                  <button
                    key={status}
                    onClick={() => setSelectedStatus(status)}
                    className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${
                      selectedStatus === status
                        ? "bg-orange-500 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {status.charAt(0).toUpperCase() +
                      status.slice(1).replace("_", " ")}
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Booking ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Tourist
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Destination
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Dates
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        People
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td
                          colSpan="8"
                          className="px-6 py-8 text-center text-gray-500"
                        >
                          No bookings found
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((booking) => (
                        <tr key={booking._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {booking.booking_number}
                            {booking.booking_type === "custom" && (
                              <span className="ml-2 text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                                Custom
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {booking.tourist_id?.name || booking.contact_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {booking.contact_phone}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {booking.destination}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(booking.start_date)} -{" "}
                            {formatDate(booking.end_date)}
                            <div className="text-xs text-gray-400">
                              {booking.duration_days} days
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {booking.number_of_people}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                            ${booking.total_amount?.toFixed(2) || "0.00"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={getStatusBadgeClass(booking.status)}
                            >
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
                              {booking.status === "pending" && (
                                <>
                                  <button
                                    onClick={() =>
                                      handleAcceptBooking(
                                        booking._id,
                                        booking.booking_type === "custom"
                                      )
                                    }
                                    className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-lg"
                                    title={
                                      booking.booking_type === "custom"
                                        ? "Provide Quote"
                                        : "Accept"
                                    }
                                  >
                                    <CheckCircleIcon className="w-5 h-5" />
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleRejectBooking(booking._id)
                                    }
                                    className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                                    title="Reject"
                                  >
                                    <XCircleIcon className="w-5 h-5" />
                                  </button>
                                </>
                              )}
                              {booking.status === "confirmed" && (
                                <button
                                  onClick={() => handleStartTrip(booking._id)}
                                  className="px-3 py-1 bg-purple-500 text-white text-xs rounded-lg hover:bg-purple-600 flex items-center gap-1"
                                >
                                  <PlayIcon className="w-4 h-4" />
                                  Start Trip
                                </button>
                              )}
                              {booking.status === "in_progress" && (
                                <button
                                  onClick={() =>
                                    handleCompleteTrip(booking._id)
                                  }
                                  className="px-3 py-1 bg-green-500 text-white text-xs rounded-lg hover:bg-green-600 flex items-center gap-1"
                                >
                                  <CheckIcon className="w-4 h-4" />
                                  Complete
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

      {/* Trip Packages Tab */}
      {activeTab === "packages" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Trip Packages</h2>
            <div className="flex gap-2">
              <button
                onClick={() => downloadReport("packages")}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
              >
                📊 Package Report
              </button>
              <button
                onClick={handleCreatePackage}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
              >
                <PlusIcon className="w-5 h-5" />
                Add Package
              </button>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search packages by name, destination, or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : packages.length === 0 ? (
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
                      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m13-8l-4 4m0 0l-4-4m4 4V3"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No packages yet
                </h3>
                <p className="text-gray-500 mb-4">
                  Create your first tour package to start attracting customers
                </p>
                <button
                  onClick={handleCreatePackage}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                >
                  Create Package
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Package Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Destination
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Duration
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Price
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredPackages.map((pkg) => (
                      <tr key={pkg._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {pkg.package_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {pkg.destination}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className="px-2 py-1 text-xs font-semibold rounded-full capitalize bg-blue-100 text-blue-800">
                            {pkg.tour_type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {pkg.duration.days} days / {pkg.duration.nights}{" "}
                          nights
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                          ${pkg.price_per_person}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              pkg.is_active
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {pkg.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleViewPackage(pkg._id)}
                              className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-lg"
                              title="View Package"
                            >
                              <EyeIcon className="w-5 h-5" />
                            </button>

                            {/* edit */}
                            <button
                              onClick={() => handleEditPackage(pkg)}
                              className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                              title="Edit Package"
                            >
                              <PencilIcon className="w-5 h-5" />
                            </button>
                            {/* delete */}
                            <button
                              onClick={() => handleDeletePackage(pkg._id)}
                              className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                              title="Delete Package"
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
        </div>
      )}

      {/* Gallery Tab */}
      {activeTab === "gallery" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Photo Gallery</h2>
          </div>

          <GalleryManager />
        </div>
      )}

      {/* Itinerary Tab */}
      {activeTab === "itinerary" && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold mb-6">Itinerary Builder</h2>
          <p className="text-gray-500 text-center py-8">
            Build detailed day-by-day itineraries for your packages
            <br />
            <span className="text-sm">
              Add activities, meals, accommodation details for each day
            </span>
          </p>
        </div>
      )}

      {/* Booking Details Modal */}
      {showBookingDetails && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold">Tour Booking Details</h2>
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
                  <label className="text-sm font-medium text-gray-500">
                    Booking Number
                  </label>
                  <p className="text-lg font-semibold">
                    {selectedBooking.booking_number}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Booking Type
                  </label>
                  <p className="text-lg font-semibold capitalize">
                    {selectedBooking.booking_type}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Trip Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Destination
                    </label>
                    <p>{selectedBooking.destination}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Duration
                    </label>
                    <p>{selectedBooking.duration_days} days</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Start Date
                    </label>
                    <p>{formatDate(selectedBooking.start_date)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      End Date
                    </label>
                    <p>{formatDate(selectedBooking.end_date)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Number of People
                    </label>
                    <p>{selectedBooking.number_of_people}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Language
                    </label>
                    <p>{selectedBooking.language_preference}</p>
                  </div>
                </div>
              </div>

              {selectedBooking.travelers &&
                selectedBooking.travelers.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Travelers</h3>
                    <div className="space-y-2">
                      {selectedBooking.travelers.map((traveler, index) => (
                        <div key={index} className="p-3 bg-gray-50 rounded-lg">
                          <p className="font-medium">{traveler.name}</p>
                          {traveler.age && (
                            <p className="text-sm text-gray-600">
                              Age: {traveler.age}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span>Base Price</span>
                  <span className="font-semibold">
                    ${selectedBooking.base_price?.toFixed(2)}
                  </span>
                </div>
                {selectedBooking.custom_quote && (
                  <div className="flex justify-between mb-2">
                    <span>Custom Quote</span>
                    <span className="font-semibold">
                      ${selectedBooking.custom_quote?.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-lg font-bold text-orange-600">
                    ${selectedBooking.total_amount?.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => setShowBookingDetails(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>
                {selectedBooking.status === "pending" && (
                  <>
                    <button
                      onClick={() => {
                        handleAcceptBooking(
                          selectedBooking._id,
                          selectedBooking.booking_type === "custom"
                        );
                        setShowBookingDetails(false);
                      }}
                      className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                    >
                      {selectedBooking.booking_type === "custom"
                        ? "Provide Quote"
                        : "Accept"}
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
                {selectedBooking.status === "confirmed" && (
                  <button
                    onClick={() => {
                      handleStartTrip(selectedBooking._id);
                      setShowBookingDetails(false);
                    }}
                    className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                  >
                    Start Trip
                  </button>
                )}
                {selectedBooking.status === "in_progress" && (
                  <button
                    onClick={() => {
                      handleCompleteTrip(selectedBooking._id);
                      setShowBookingDetails(false);
                    }}
                    className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                  >
                    Complete Trip
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Package View Modal */}
      {showPackageViewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Package Details
                </h2>
                <button
                  onClick={() => setShowPackageViewModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              {packageViewLoading ? (
                <div className="flex items-center justify-center p-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                </div>
              ) : viewingPackage ? (
                <div className="space-y-6">
                  {/* Basic Information */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-xl font-semibold mb-4 text-gray-900">
                      {viewingPackage.package_name}
                    </h3>
                    <p className="text-gray-700 leading-relaxed">
                      {viewingPackage.description}
                    </p>
                  </div>

                  {/* Trip Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center mb-2">
                        <MapIcon className="w-5 h-5 text-orange-500 mr-2" />
                        <h4 className="font-semibold text-gray-900">
                          Destination
                        </h4>
                      </div>
                      <p className="text-gray-700">
                        {viewingPackage.destination}
                      </p>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center mb-2">
                        <ClockIcon className="w-5 h-5 text-orange-500 mr-2" />
                        <h4 className="font-semibold text-gray-900">
                          Duration
                        </h4>
                      </div>
                      <p className="text-gray-700">
                        {viewingPackage.duration.days} days /{" "}
                        {viewingPackage.duration.nights} nights
                      </p>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center mb-2">
                        <CurrencyDollarIcon className="w-5 h-5 text-orange-500 mr-2" />
                        <h4 className="font-semibold text-gray-900">Price</h4>
                      </div>
                      <p className="text-gray-700 text-lg font-bold">
                        ${viewingPackage.price_per_person} per person
                      </p>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center mb-2">
                        <UserIcon className="w-5 h-5 text-orange-500 mr-2" />
                        <h4 className="font-semibold text-gray-900">
                          Group Size
                        </h4>
                      </div>
                      <p className="text-gray-700">
                        {viewingPackage.min_group_size} -{" "}
                        {viewingPackage.max_group_size} people
                      </p>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-2">
                        Tour Type
                      </h4>
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium capitalize">
                        {viewingPackage.tour_type}
                      </span>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-2">
                        Difficulty
                      </h4>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${
                          viewingPackage.difficulty_level === "easy"
                            ? "bg-green-100 text-green-800"
                            : viewingPackage.difficulty_level === "moderate"
                            ? "bg-yellow-100 text-yellow-800"
                            : viewingPackage.difficulty_level === "challenging"
                            ? "bg-orange-100 text-orange-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {viewingPackage.difficulty_level}
                      </span>
                    </div>
                  </div>

                  {/* Languages */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">
                      Languages Offered
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {viewingPackage.languages_offered.map(
                        (language, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
                          >
                            {language}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  {/* Inclusions */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">
                      What's Included
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center">
                        <div
                          className={`w-4 h-4 rounded-full mr-3 ${
                            viewingPackage.transportation_included
                              ? "bg-green-500"
                              : "bg-gray-300"
                          }`}
                        ></div>
                        <span className="text-gray-700">Transportation</span>
                      </div>
                      <div className="flex items-center">
                        <div
                          className={`w-4 h-4 rounded-full mr-3 ${
                            viewingPackage.accommodation_included
                              ? "bg-green-500"
                              : "bg-gray-300"
                          }`}
                        ></div>
                        <span className="text-gray-700">Accommodation</span>
                      </div>
                      <div className="flex items-center">
                        <div
                          className={`w-4 h-4 rounded-full mr-3 ${
                            viewingPackage.meals_included
                              ? "bg-green-500"
                              : "bg-gray-300"
                          }`}
                        ></div>
                        <span className="text-gray-700">Meals</span>
                      </div>
                    </div>
                  </div>

                  {/* Policies and Requirements */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">
                        Cancellation Policy
                      </h4>
                      <p className="text-gray-700 text-sm">
                        {viewingPackage.cancellation_policy}
                      </p>
                    </div>

                    {viewingPackage.special_requirements && (
                      <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-3">
                          Special Requirements
                        </h4>
                        <p className="text-gray-700 text-sm">
                          {viewingPackage.special_requirements}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Status and Timestamps */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center">
                        <span className="text-gray-600 mr-2">Status:</span>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            viewingPackage.is_active
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {viewingPackage.is_active ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      <p>
                        Created:{" "}
                        {new Date(
                          viewingPackage.createdAt
                        ).toLocaleDateString()}
                      </p>
                      <p>
                        Last Updated:{" "}
                        {new Date(
                          viewingPackage.updatedAt
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t">
                    <button
                      onClick={() => setShowPackageViewModal(false)}
                      className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Close
                    </button>
                    <button
                      onClick={() => {
                        setShowPackageViewModal(false);
                        handleEditPackage(viewingPackage);
                      }}
                      className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <PencilIcon className="w-4 h-4" />
                      Edit Package
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <p>Package details not available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Package Modal */}
      <PackageModal
        isOpen={showPackageModal}
        onClose={() => setShowPackageModal(false)}
        onSave={handleSavePackage}
        package={selectedPackage}
        isEditing={isEditingPackage}
        imageUpload={imageUpload}
        setImageUpload={setImageUpload}
        imageUploading={imageUploading}
        handleImageUpload={handleImageUpload}
      />
    </div>
  );
};

export default TourGuideDashboard;
