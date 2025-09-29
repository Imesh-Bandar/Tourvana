import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, Bed, Users, Wifi, Car } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import SearchBar from '@/components/ui/SearchBar';
import Select from '@/components/ui/Select';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';
import api from '@/lib/api';
import { Room } from '@/types';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

const RoomsList: React.FC = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRooms, setTotalRooms] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [deleteModal, setDeleteModal] = useState<{ show: boolean; room: Room | null }>({
    show: false,
    room: null,
  });

  const typeOptions = [
    { value: '', label: 'All Types' },
    { value: 'single', label: 'Single Room' },
    { value: 'double', label: 'Double Room' },
    { value: 'suite', label: 'Suite' },
    { value: 'deluxe', label: 'Deluxe Room' },
    { value: 'family', label: 'Family Room' },
  ];

  const availabilityOptions = [
    { value: '', label: 'All Rooms' },
    { value: 'available', label: 'Available' },
    { value: 'unavailable', label: 'Unavailable' },
  ];

  useEffect(() => {
    loadRooms();
  }, [currentPage, typeFilter, availabilityFilter]);

  const loadRooms = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '12',
      });

      if (typeFilter) params.set('type', typeFilter);
      if (availabilityFilter) {
        params.set('is_available', availabilityFilter === 'available' ? 'true' : 'false');
      }
      if (searchQuery) params.set('search', searchQuery);

      const response = await api.get(`/api/v1/rooms?${params.toString()}`);
      const data = response.data;

      setRooms(data.data || []);
      setTotalPages(data.totalPages || 1);
      setTotalRooms(data.total || 0);
    } catch (error) {
      console.error('Failed to load rooms:', error);
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    loadRooms();
  };

  const handleToggleAvailability = async (roomId: string, currentStatus: boolean) => {
    try {
      await api.put(`/api/v1/rooms/${roomId}`, {
        is_available: !currentStatus,
      });

      toast.success(`Room ${!currentStatus ? 'made available' : 'made unavailable'} successfully`);
      loadRooms();
    } catch (error) {
      console.error('Failed to update room availability:', error);
      toast.error('Failed to update room availability');
    }
  };

  const handleDeleteRoom = async () => {
    if (!deleteModal.room) return;

    try {
      await api.delete(`/api/v1/rooms/${deleteModal.room._id}`);
      toast.success('Room deleted successfully');
      setDeleteModal({ show: false, room: null });
      loadRooms();
    } catch (error) {
      console.error('Failed to delete room:', error);
      toast.error('Failed to delete room');
    }
  };

  const getAmenityIcon = (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case 'wifi':
      case 'wi-fi':
        return <Wifi className="h-4 w-4" />;
      case 'parking':
        return <Car className="h-4 w-4" />;
      case 'bed':
      case 'king bed':
      case 'queen bed':
        return <Bed className="h-4 w-4" />;
      default:
        return <span className="h-4 w-4 bg-gray-300 rounded-full flex-shrink-0" />;
    }
  };

  const renderRoomCard = (room: Room) => (
    <Card key={room._id} className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        {room.images && room.images.length > 0 && (
          <img
            src={room.images[0]}
            alt={room.name}
            className="w-full h-48 object-cover rounded-lg mb-4"
          />
        )}
        
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-lg">{room.name}</h3>
              <p className="text-sm text-gray-500 capitalize">{room.type}</p>
            </div>
            <Badge variant={room.is_available ? 'success' : 'error'}>
              {room.is_available ? 'Available' : 'Unavailable'}
            </Badge>
          </div>
          
          <p className="text-gray-600 text-sm line-clamp-3">{room.description}</p>
          
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-1" />
              {room.capacity} guests
            </div>
            <div className="flex items-center">
              <span className="font-medium">{formatCurrency(room.price_per_night)}</span>
              <span className="ml-1">/night</span>
            </div>
          </div>
          
          {room.amenities && room.amenities.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Amenities:</p>
              <div className="flex flex-wrap gap-2">
                {room.amenities.slice(0, 4).map((amenity, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-1 bg-gray-100 px-2 py-1 rounded-full text-xs"
                  >
                    {getAmenityIcon(amenity)}
                    <span>{amenity}</span>
                  </div>
                ))}
                {room.amenities.length > 4 && (
                  <span className="text-xs text-gray-500">
                    +{room.amenities.length - 4} more
                  </span>
                )}
              </div>
            </div>
          )}
          
          <div className="flex items-center space-x-2 pt-4 border-t">
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate(`/rooms/${room._id}/bookings`)}
            >
              <Eye className="h-4 w-4 mr-1" />
              Bookings
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate(`/rooms/${room._id}/edit`)}
            >
              <Edit className="h-4 w-4 mr-1" />
              Edit
            </Button>
            <Button
              size="sm"
              variant={room.is_available ? 'outline' : 'secondary'}
              onClick={() => handleToggleAvailability(room._id, room.is_available)}
            >
              {room.is_available ? 'Disable' : 'Enable'}
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => setDeleteModal({ show: true, room })}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Rooms</h1>
          <p className="mt-2 text-gray-600">
            Manage your hotel rooms and availability
          </p>
        </div>
        <Link to="/rooms/create">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Room
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <SearchBar
                placeholder="Search rooms..."
                onSearch={setSearchQuery}
                onClear={() => setSearchQuery('')}
                defaultValue={searchQuery}
              />
            </div>
            <Select
              options={typeOptions}
              value={typeFilter}
              onValueChange={setTypeFilter}
              placeholder="Filter by type"
            />
            <Select
              options={availabilityOptions}
              value={availabilityFilter}
              onValueChange={setAvailabilityFilter}
              placeholder="Filter by availability"
            />
          </div>
          <div className="mt-4">
            <Button onClick={handleSearch}>
              Apply Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Rooms Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : rooms.length === 0 ? (
        <EmptyState
          title="No rooms found"
          description="You haven't added any rooms yet, or no rooms match your filters."
          action={
            <Link to="/rooms/create">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Room
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map(renderRoomCard)}
          </div>

          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                showInfo
                totalItems={totalRooms}
                itemsPerPage={12}
              />
            </div>
          )}
        </>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, room: null })}
        title="Delete Room"
        size="md"
      >
        {deleteModal.room && (
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to delete "{deleteModal.room.name}"? This action cannot be undone.
            </p>
            <div className="flex space-x-4">
              <Button
                variant="destructive"
                onClick={handleDeleteRoom}
                className="flex-1"
              >
                Delete Room
              </Button>
              <Button
                variant="outline"
                onClick={() => setDeleteModal({ show: false, room: null })}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default RoomsList;