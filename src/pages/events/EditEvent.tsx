import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import FileUpload from '@/components/ui/FileUpload';
import Spinner from '@/components/ui/Spinner';
import api from '@/lib/api';
import { Event } from '@/types';
import toast from 'react-hot-toast';

interface EventForm {
  title: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  price: number;
  capacity: number;
  category: string;
  location_id?: string;
  is_featured: boolean;
  is_active: boolean;
}

const EditEvent: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [event, setEvent] = useState<Event | null>(null);
  const [eventImage, setEventImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm<EventForm>();

  const categoryOptions = [
    { value: 'cultural', label: 'Cultural' },
    { value: 'adventure', label: 'Adventure' },
    { value: 'nature', label: 'Nature' },
    { value: 'food', label: 'Food & Drink' },
    { value: 'festival', label: 'Festival' },
    { value: 'workshop', label: 'Workshop' },
    { value: 'entertainment', label: 'Entertainment' },
    { value: 'sports', label: 'Sports' },
    { value: 'education', label: 'Education' },
    { value: 'other', label: 'Other' },
  ];

  useEffect(() => {
    if (id) {
      loadEvent();
    }
  }, [id]);

  const loadEvent = async () => {
    try {
      setInitialLoading(true);
      const response = await api.get(`/api/v1/events/${id}`);
      const eventData = response.data.data;
      
      setEvent(eventData);
      setImagePreview(eventData.image_url || '');
      
      // Reset form with event data
      reset({
        title: eventData.title,
        description: eventData.description,
        event_date: eventData.event_date.split('T')[0],
        start_time: eventData.start_time,
        end_time: eventData.end_time,
        price: eventData.price,
        capacity: eventData.capacity,
        category: eventData.category,
        location_id: eventData.location_id || '',
        is_featured: eventData.is_featured,
        is_active: eventData.is_active,
      });
    } catch (error) {
      console.error('Failed to load event:', error);
      toast.error('Failed to load event');
      navigate('/events');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleImageSelect = (file: File) => {
    setEventImage(file);
    const url = URL.createObjectURL(file);
    setImagePreview(url);
  };

  const handleImageRemove = () => {
    setEventImage(null);
    setImagePreview(event?.image_url || '');
  };

  const onSubmit = async (data: EventForm) => {
    try {
      setLoading(true);

      const formData = new FormData();
      
      // Add form fields
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });

      // Add image if selected
      if (eventImage) {
        formData.append('image', eventImage);
      }

      await api.put(`/api/v1/events/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Event updated successfully!');
      navigate('/events');
    } catch (error: any) {
      console.error('Failed to update event:', error);
      toast.error(error.response?.data?.message || 'Failed to update event');
    } finally {
      setLoading(false);
    }
  };

  const startTime = watch('start_time');
  // const eventDate = watch('event_date'); // Unused but may be needed for validation
  const today = new Date().toISOString().split('T')[0];

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Event Not Found</h1>
          <p className="mt-2 text-gray-600">The event you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/events')} className="mt-4">
            Back to Events
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Button
          variant="outline"
          onClick={() => navigate('/events')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Events
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">Edit Event</h1>
        <p className="mt-2 text-gray-600">
          Update your event details
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <Input
              label="Event Title *"
              {...register('title', { required: 'Event title is required' })}
              error={errors.title?.message}
              placeholder="Enter a compelling event title"
            />

            <div>
              <label className="form-label text-gray-700 mb-2 block">
                Event Description *
              </label>
              <textarea
                {...register('description', { required: 'Event description is required' })}
                className="form-input min-h-[120px] resize-vertical"
                placeholder="Describe your event in detail..."
              />
              {errors.description && (
                <p className="text-sm text-red-600 mt-1">{errors.description.message}</p>
              )}
            </div>

            <Select
              label="Category *"
              options={categoryOptions}
              {...register('category', { required: 'Category is required' })}
              error={errors.category?.message}
              placeholder="Select event category"
            />

            <FileUpload
              label="Event Image"
              onFileSelect={handleImageSelect}
              onFileRemove={handleImageRemove}
              preview={imagePreview}
              accept="image/*"
              maxSize={10}
            />
          </CardContent>
        </Card>

        {/* Date & Time */}
        <Card>
          <CardHeader>
            <CardTitle>Date & Time</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input
                label="Event Date *"
                type="date"
                {...register('event_date', { 
                  required: 'Event date is required'
                })}
                error={errors.event_date?.message}
                min={today}
              />

              <Input
                label="Start Time *"
                type="time"
                {...register('start_time', { required: 'Start time is required' })}
                error={errors.start_time?.message}
              />

              <Input
                label="End Time *"
                type="time"
                {...register('end_time', { 
                  required: 'End time is required',
                  validate: (value) => {
                    if (startTime && value <= startTime) {
                      return 'End time must be after start time';
                    }
                    return true;
                  }
                })}
                error={errors.end_time?.message}
              />
            </div>
          </CardContent>
        </Card>

        {/* Pricing & Capacity */}
        <Card>
          <CardHeader>
            <CardTitle>Pricing & Capacity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Price (USD) *"
                type="number"
                step="0.01"
                min="0"
                {...register('price', { 
                  required: 'Price is required',
                  min: { value: 0, message: 'Price must be positive' }
                })}
                error={errors.price?.message}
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
                placeholder="Enter maximum number of participants"
              />
            </div>
          </CardContent>
        </Card>

        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Event Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  {...register('is_active')}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label className="text-sm font-medium text-gray-700">
                  Active (visible to customers)
                </label>
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  {...register('is_featured')}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label className="text-sm font-medium text-gray-700">
                  Featured (highlighted on homepage)
                </label>
              </div>
            </div>

            <Input
              label="Location Details"
              {...register('location_id')}
              placeholder="Enter event location or address"
            />
          </CardContent>
        </Card>

        {/* Event Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Event Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-700">Registered</label>
                <p className="text-2xl font-bold text-primary-600">{event.registered_count}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Capacity</label>
                <p className="text-2xl font-bold text-gray-900">{event.capacity}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Available</label>
                <p className="text-2xl font-bold text-green-600">
                  {event.capacity - event.registered_count}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/events')}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={loading}
            className="flex-1"
          >
            Update Event
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditEvent;