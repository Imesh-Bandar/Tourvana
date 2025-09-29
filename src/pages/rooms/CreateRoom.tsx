import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Plus, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import FileUpload from '@/components/ui/FileUpload';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface RoomForm {
  name: string;
  description: string;
  type: string;
  price_per_night: number;
  capacity: number;
}

const CreateRoom: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [roomImages, setRoomImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [amenities, setAmenities] = useState<string[]>(['WiFi', 'Air Conditioning']);
  const [newAmenity, setNewAmenity] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RoomForm>();

  const typeOptions = [
    { value: 'single', label: 'Single Room' },
    { value: 'double', label: 'Double Room' },
    { value: 'suite', label: 'Suite' },
    { value: 'deluxe', label: 'Deluxe Room' },
    { value: 'family', label: 'Family Room' },
    { value: 'penthouse', label: 'Penthouse' },
  ];

  const handleImageSelect = (file: File) => {
    setRoomImages(prev => [...prev, file]);
    const url = URL.createObjectURL(file);
    setImagePreviews(prev => [...prev, url]);
  };

  const handleImageRemove = (index: number) => {
    setRoomImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const addAmenity = () => {
    if (newAmenity.trim() && !amenities.includes(newAmenity.trim())) {
      setAmenities(prev => [...prev, newAmenity.trim()]);
      setNewAmenity('');
    }
  };

  const removeAmenity = (amenity: string) => {
    setAmenities(prev => prev.filter(a => a !== amenity));
  };

  const onSubmit = async (data: RoomForm) => {
    try {
      setLoading(true);

      const formData = new FormData();
      
      // Add form fields
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });

      // Add amenities
      formData.append('amenities', JSON.stringify(amenities));

      // Add images
      roomImages.forEach((image) => {
        formData.append(`images`, image);
      });

      await api.post('/api/v1/rooms', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Room created successfully!');
      navigate('/rooms');
    } catch (error: any) {
      console.error('Failed to create room:', error);
      toast.error(error.response?.data?.message || 'Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Button
          variant="outline"
          onClick={() => navigate('/rooms')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Rooms
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">Add New Room</h1>
        <p className="mt-2 text-gray-600">
          Create a new room listing for your hotel
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Room Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <Input
              label="Room Name *"
              {...register('name', { required: 'Room name is required' })}
              error={errors.name?.message}
              placeholder="e.g., Deluxe Ocean View Suite"
            />

            <div>
              <label className="form-label text-gray-700 mb-2 block">
                Room Description *
              </label>
              <textarea
                {...register('description', { required: 'Room description is required' })}
                className="form-input min-h-[120px] resize-vertical"
                placeholder="Describe the room features, views, and amenities..."
              />
              {errors.description && (
                <p className="text-sm text-red-600 mt-1">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Select
                label="Room Type *"
                options={typeOptions}
                {...register('type', { required: 'Room type is required' })}
                error={errors.type?.message}
                placeholder="Select room type"
              />

              <Input
                label="Price per Night (USD) *"
                type="number"
                step="0.01"
                min="0"
                {...register('price_per_night', { 
                  required: 'Price is required',
                  min: { value: 0, message: 'Price must be positive' }
                })}
                error={errors.price_per_night?.message}
                placeholder="0.00"
              />

              <Input
                label="Maximum Capacity *"
                type="number"
                min="1"
                {...register('capacity', { 
                  required: 'Capacity is required',
                  min: { value: 1, message: 'Capacity must be at least 1' }
                })}
                error={errors.capacity?.message}
                placeholder="Number of guests"
              />
            </div>
          </CardContent>
        </Card>

        {/* Amenities */}
        <Card>
          <CardHeader>
            <CardTitle>Amenities</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex space-x-2">
              <Input
                placeholder="Add amenity (e.g., Balcony, Mini Bar)"
                value={newAmenity}
                onChange={(e) => setNewAmenity(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
                className="flex-1"
              />
              <Button type="button" onClick={addAmenity}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {amenities.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-3">Current Amenities:</p>
                <div className="flex flex-wrap gap-2">
                  {amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center space-x-2 bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm"
                    >
                      <span>{amenity}</span>
                      <button
                        type="button"
                        onClick={() => removeAmenity(amenity)}
                        className="text-primary-500 hover:text-primary-700"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Images */}
        <Card>
          <CardHeader>
            <CardTitle>Room Images</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FileUpload
              label="Add Room Images"
              onFileSelect={handleImageSelect}
              accept="image/*"
              maxSize={10}
            />

            {imagePreviews.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-3">Uploaded Images:</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`Room ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute -top-2 -right-2 p-1 h-auto rounded-full"
                        onClick={() => handleImageRemove(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/rooms')}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={loading}
            className="flex-1"
          >
            Create Room
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateRoom;