import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const BookingPage = () => {
  const navigate = useNavigate();
  const { providerId } = useParams();

  useEffect(() => {
    // Redirect to the new booking redirect component
    if (providerId) {
      navigate(`/booking/${providerId}`, { replace: true });
    } else {
      navigate('/providers', { replace: true });
    }
  }, [navigate, providerId]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Redirecting...</h2>
        <p className="text-gray-600">Please wait while we prepare your booking page.</p>
      </div>
    </div>
  );
};

export default BookingPage;