import React from 'react';
import { useParams } from 'react-router-dom';

const BookingFormPage = () => {
  const { provider_type, providerId } = useParams();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-8">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4">Book {provider_type.replace('_', ' ')} Service</h1>
        <p className="text-sm text-gray-600 mb-6">Provider ID: {providerId}</p>
        {/* TODO: implement booking form */}
        <p>Booking form coming soon...</p>
      </div>
    </div>
  );
};

export default BookingFormPage;