import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Calendar, Save, ArrowLeft } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormInput } from '@/components/ui/FormInput';
import { FileUploader } from '@/components/ui/FileUploader';
import { Spinner } from '@/components/ui/Spinner';
import toast from 'react-hot-toast';

export const EventFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [eventImages, setEventImages] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  useEffect(() => {
    if (isEdit) {
      fetchEvent();
    }
  }, [id, isEdit]);

  const fetchEvent = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/api/v1/events/${id}`);
      const event = response.data.data;
      
      reset({
        title: event.title,
        description: event.description,
        event_date: event.event_date.split('T')[0],
        start_time: event.start_time,
        end_time: event.end_time,
        price: event.price,
        capacity: event.capacity,
        category: event.category,
        is_featured: event.is_featured,
        is_active: event.is_active,
      });
    } catch (error) {
      console.error('Error fetching event:', error);
      toast.error('Failed to load event details');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setSubmitLoading(true);
      const formData = new FormData();
      
      Object.keys(data).forEach(key => {
        if (data[key] !== undefined && data[key] !== '') {
          formData.append(key, data[key]);
        }
      });

      if (eventImages.length > 0) {
        formData.append('image', eventImages[0]);
      }

      if (isEdit) {
        await apiClient.putFormData(`/api/v1/events/${id}`, formData);
        toast.success('Event updated successfully!');
      } else {
        await apiClient.postFormData('/api/v1/events', formData);
        toast.success('Event created successfully!');
      }

      navigate('/event-manager/events');
    } catch (error) {
      console.error('Error saving event:', error);
      toast.error('Failed to save event');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/event-manager/events')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Events
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-900">
            {isEdit ? 'Edit Event' : 'Create New Event'}
          </h1>
          <p className="text-gray-600 mt-2">
            {isEdit ? 'Update your event details' : 'Fill in the details to create your event'}
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <FormInput
              label="Event Title"
              required
              {...register('title', {
                required: 'Event title is required',
              })}
              error={errors.title?.message}
            />

            <div>
              <label className="form-label">Description</label>
              <textarea
                {...register('description', {
                  required: 'Description is required',
                })}
                rows={4}
                className="form-input"
                placeholder="Describe your event..."
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormInput
                label="Event Date"
                type="date"
                required
                {...register('event_date', {
                  required: 'Event date is required',
                })}
                error={errors.event_date?.message}
              />

              <FormInput
                label="Start Time"
                type="time"
                required
                {...register('start_time', {
                  required: 'Start time is required',
                })}
                error={errors.start_time?.message}
              />

              <FormInput
                label="End Time"
                type="time"
                required
                {...register('end_time', {
                  required: 'End time is required',
                })}
                error={errors.end_time?.message}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormInput
                label="Price ($)"
                type="number"
                step="0.01"
                required
                {...register('price', {
                  required: 'Price is required',
                  min: { value: 0, message: 'Price must be positive' },
                })}
                error={errors.price?.message}
              />

              <FormInput
                label="Capacity"
                type="number"
                required
                {...register('capacity', {
                  required: 'Capacity is required',
                  min: { value: 1, message: 'Capacity must be at least 1' },
                })}
                error={errors.capacity?.message}
              />

              <FormInput
                label="Category"
                required
                {...register('category', {
                  required: 'Category is required',
                })}
                error={errors.category?.message}
                placeholder="e.g., Concert, Workshop, Conference"
              />
            </div>

            <FileUploader
              label="Event Image"
              accept="image/*"
              files={eventImages}
              onFilesChange={setEventImages}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_featured"
                  {...register('is_featured')}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="is_featured" className="ml-2 block text-sm text-gray-900">
                  Featured Event
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_active"
                  {...register('is_active')}
                  defaultChecked
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
                  Active Event
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/event-manager/events')}
              >
                Cancel
              </Button>
              <Button type="submit" loading={submitLoading}>
                <Save className="h-4 w-4 mr-2" />
                {isEdit ? 'Update Event' : 'Create Event'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};