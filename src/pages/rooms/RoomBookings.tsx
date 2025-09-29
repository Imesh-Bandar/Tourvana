import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';

const RoomBookings: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Room Bookings</h1>
        <p className="mt-2 text-gray-600">
          Manage all room bookings across your hotel
        </p>
      </div>
      
      <Card>
        <CardContent className="p-12 text-center">
          <p className="text-gray-600 mb-4">Room Bookings management coming soon...</p>
          <p className="text-sm text-gray-500">
            This will show all room bookings with approval/rejection functionality similar to EventBookings
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default RoomBookings;