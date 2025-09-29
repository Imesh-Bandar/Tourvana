import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Hotel, Save, ArrowLeft } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormInput } from '@/components/ui/FormInput';
import { FileUploader } from '@/components/ui/FileUploader';
import toast from 'react-hot-toast';

export const RoomFormPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [roomImages, setRoomImages] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const formData = new FormData();
      
      Object.keys(data).forEach(key => {
        if (data[key] !== undefined && data[key] !== '') {
          if (key === 'amenities') {
            const amenities = data[key].split(',').map(a => a.trim());
            amenities.forEach(amenity => formData.append('amenities[]', amenity));
          } else {
            formData.append(key, data[key]);
          }
        }
      });

      roomImages.forEach((image, index) => {
        formData.append('images', image);
      });

      await apiClient.postFormData('/api/v1/rooms', formData);
      toast.success('Room created successfully!');
      navigate('/hotel-manager/rooms');
    } catch (error) {
      console.error('Error creating room:', error);
      toast.error('Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/hotel-manager/rooms')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Rooms
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-900">Add New Room</h1>
          <p className="text-gray-600 mt-2">
            Create a new room listing for your hotel
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Room Number"
                required
                {...register('room_number', {
                  required: 'Room number is required',
                })}
                error={errors.room_number?.message}
              />

              <FormInput
                label="Room Type"
                required
                {...register('room_type', {
                  required: 'Room type is required',
                })}
                error={errors.room_type?.message}
                placeholder="e.g., Deluxe, Suite, Standard"
              />
            </div>

            <div>
              <label className="form-label">Description</label>
              <textarea
                {...register('description', {
                  required: 'Description is required',
                })}
                rows={4}
                className="form-input"
                placeholder="Describe your room..."
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Price per Night ($)"
                type="number"
                step="0.01"
                required
                {...register('price_per_night', {
                  required: 'Price is required',
                  min: { value: 0, message: 'Price must be positive' },
                })}
                error={errors.price_per_night?.message}
              />

              <FormInput
                label="Capacity (guests)"
                type="number"
                required
                {...register('capacity', {
                  required: 'Capacity is required',
                  min: { value: 1, message: 'Capacity must be at least 1' },
                })}
                error={errors.capacity?.message}
              />
            </div>

            <FormInput
              label="Amenities (comma-separated)"
              {...register('amenities')}
              error={errors.amenities?.message}
              placeholder="WiFi, Air Conditioning, TV, Mini Bar"
            />

            <FileUploader
              label="Room Images"
              accept="image/*"
              multiple
              files={roomImages}
              onFilesChange={setRoomImages}
            />

            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_available"
                {...register('is_available')}
                defaultChecked
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label htmlFor="is_available" className="ml-2 block text-sm text-gray-900">
                Available for booking
              </label>
            </div>

            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/hotel-manager/rooms')}
              >
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                <Save className="h-4 w-4 mr-2" />
                Create Room
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};