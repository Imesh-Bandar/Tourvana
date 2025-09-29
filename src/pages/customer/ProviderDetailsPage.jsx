import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Star, MapPin, Phone, Mail, Calendar, Users } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import toast from 'react-hot-toast';

export const ProviderDetailsPage = () => {
  const { id } = useParams();
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    fetchProviderDetails();
  }, [id]);

  const fetchProviderDetails = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/api/v1/search/provider/${id}`);
      setProvider(response.data.data);
    } catch (error) {
      console.error('Error fetching provider details:', error);
      toast.error('Failed to load provider details');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    try {
      setBookingLoading(true);
      // This would implement actual booking logic
      await apiClient.post('/api/v1/bookings', {
        provider_id: id,
        // Add other booking details
      });
      toast.success('Booking request submitted!');
    } catch (error) {
      console.error('Booking error:', error);
      toast.error('Failed to submit booking');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Provider not found</h2>
          <p className="text-gray-600">The provider you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          {provider.image_url && (
            <img
              src={provider.image_url}
              alt={provider.name}
              className="w-full h-64 object-cover rounded-lg mb-6"
            />
          )}
          
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {provider.name || provider.title}
              </h1>
              
              {provider.location && (
                <div className="flex items-center text-gray-600 mb-2">
                  <MapPin className="h-5 w-5 mr-2" />
                  {provider.location}
                </div>
              )}
              
              {provider.rating && (
                <div className="flex items-center mb-4">
                  <Star className="h-5 w-5 text-yellow-400 fill-current mr-1" />
                  <span className="font-medium">{provider.rating}</span>
                  <span className="text-gray-500 ml-1">
                    ({provider.review_count || 0} reviews)
                  </span>
                </div>
              )}
            </div>
            
            <div className="text-right">
              {provider.price && (
                <div className="text-2xl font-bold text-primary-600 mb-2">
                  ${provider.price}
                  <span className="text-sm font-normal text-gray-500">
                    /hour
                  </span>
                </div>
              )}
              
              <Button onClick={handleBooking} loading={bookingLoading}>
                Book Now
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
              <p className="text-gray-600 leading-relaxed">
                {provider.description || provider.bio || 'No description available.'}
              </p>
            </Card>

            {provider.specializations && (
              <Card>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Specializations</h2>
                <div className="flex flex-wrap gap-2">
                  {provider.specializations.map((spec, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </Card>
            )}

            {provider.languages && (
              <Card>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Languages</h2>
                <div className="flex flex-wrap gap-2">
                  {provider.languages.map((lang, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="space-y-3">
                {provider.email && (
                  <div className="flex items-center">
                    <Mail className="h-4 w-4 text-gray-400 mr-3" />
                    <span className="text-sm text-gray-600">{provider.email}</span>
                  </div>
                )}
                
                {provider.contact_number && (
                  <div className="flex items-center">
                    <Phone className="h-4 w-4 text-gray-400 mr-3" />
                    <span className="text-sm text-gray-600">{provider.contact_number}</span>
                  </div>
                )}
              </div>
            </Card>

            {provider.experience_years && (
              <Card>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Experience</h3>
                <div className="flex items-center">
                  <Users className="h-5 w-5 text-primary-600 mr-2" />
                  <span className="text-gray-600">
                    {provider.experience_years} years of experience
                  </span>
                </div>
              </Card>
            )}

            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Availability</h3>
              <p className="text-sm text-gray-600 mb-4">
                Contact the provider to check availability for your preferred dates.
              </p>
              <Button variant="outline" className="w-full">
                <Calendar className="h-4 w-4 mr-2" />
                Check Availability
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};