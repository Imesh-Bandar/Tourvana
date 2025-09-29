import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Hotel, Plus, Edit, Trash2, Eye } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';

export const RoomListPage = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/v1/rooms');
      setRooms(response.data.data || []);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const RoomCard = ({ room }) => (
    <Card hover>
      <div className="flex items-start space-x-4">
        {room.image_urls && room.image_urls[0] && (
          <img
            src={room.image_urls[0]}
            alt={room.room_type}
            className="w-24 h-24 rounded-lg object-cover flex-shrink-0"
          />
        )}
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">
                Room {room.room_number} - {room.room_type}
              </h3>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {room.description}
              </p>
              
              <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                <div>Capacity: {room.capacity} guests</div>
                <div className="font-medium text-primary-600">
                  ${room.price_per_night}/night
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 ml-4">
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                room.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {room.is_available ? 'Available' : 'Unavailable'}
              </span>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">
              Amenities: {room.amenities?.slice(0, 3).join(', ')}
              {room.amenities?.length > 3 && ` +${room.amenities.length - 3} more`}
            </div>
            
            <div className="flex space-x-2">
              <Link to={`/hotel-manager/rooms/${room._id}/edit`}>
                <Button size="sm" variant="ghost">
                  <Edit className="h-4 w-4" />
                </Button>
              </Link>
              <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Rooms</h1>
              <p className="text-gray-600 mt-2">
                Manage your room listings and availability
              </p>
            </div>
            <Link to="/hotel-manager/rooms/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Room
              </Button>
            </Link>
          </div>
        </div>

        {rooms.length > 0 ? (
          <div className="space-y-6">
            {rooms.map((room) => (
              <RoomCard key={room._id} room={room} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Hotel}
            title="No rooms yet"
            description="Add your first room to start accepting bookings."
            actionLabel="Add Room"
            onAction={() => window.location.href = '/hotel-manager/rooms/new'}
          />
        )}
      </div>
    </div>
  );
};