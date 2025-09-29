import React from 'react';
import { Calendar } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';

const MyBookings: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
        <p className="mt-2 text-gray-600">
          View and manage your bookings
        </p>
      </div>
      
      <Card>
        <CardContent className="p-12 text-center">
          <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">My Bookings page coming soon...</p>
          <p className="text-sm text-gray-500">
            This will show user's event bookings, room reservations, and other bookings
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default MyBookings;