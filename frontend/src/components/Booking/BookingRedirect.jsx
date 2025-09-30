import React, { useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { searchAPI } from '../../services/api';

/**
 * Smart redirect component that routes users to the correct booking page
 * based on provider type. This replaces the old BookingPage for better UX.
 */
const BookingRedirect = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { providerId, id } = useParams();
  
  // Get provider from state or fetch if not available
  const provider = location.state?.provider;

  useEffect(() => {
    const redirectToCorrectBookingPage = async () => {
      try {
        let providerData = provider;
        
        // If provider data is not available in state, fetch it
        if (!providerData) {
          const providerIdToUse = providerId || id;
          if (providerIdToUse) {
            const response = await searchAPI.getProviderDetails(providerIdToUse);
            if (response.success) {
              providerData = response.data;
            }
          }
        }

        if (!providerData) {
          // If we still don't have provider data, redirect to provider listing
          navigate('/providers');
          return;
        }

        // Redirect to the appropriate booking page based on provider type
        const bookingRoutes = {
          'food_provider': '/booking/food-order',
          'event_manager': '/booking/event-booking',
          'hotel_manager': '/booking/hotel-booking',
          'tour_guide': '/booking/create'
        };

        const targetRoute = bookingRoutes[providerData.primary_role] || '/booking/create';
        
        // Navigate to the correct booking page with provider data
        navigate(targetRoute, { 
          state: { provider: providerData },
          replace: true // Replace current history entry to avoid back button issues
        });

      } catch (error) {
        console.error('Error redirecting to booking page:', error);
        // Fallback to provider listing if there's an error
        navigate('/providers');
      }
    };

    redirectToCorrectBookingPage();
  }, [navigate, provider, providerId, id, location.state]);

  // Show loading state while redirecting
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Redirecting to Booking Page</h2>
        <p className="text-gray-600">Please wait while we prepare your booking form...</p>
      </div>
    </div>
  );
};

export default BookingRedirect;