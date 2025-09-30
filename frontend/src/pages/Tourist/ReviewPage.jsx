import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  StarIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import {
  foodBookingAPI,
  eventBookingAPI,
  hotelBookingAPI,
  tourGuideBookingAPI
} from '../../services/api';
import { getCategoryIcon } from '../../utils/imageUtils';

const ReviewPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [booking] = useState(location.state?.booking || null);
  const [reviewData, setReviewData] = useState({ rating: 5, review: '' });
  const [loading, setLoading] = useState(false);

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Not Found</h2>
          <p className="text-gray-600 mb-6">Please select a booking to review.</p>
          <button
            onClick={() => navigate('/tourist/dashboard')}
            className="btn-primary px-6 py-3 font-semibold"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const submitReview = async () => {
    if (!reviewData.review.trim()) {
      alert('Please enter a review');
      return;
    }

    setLoading(true);
    try {
      let response;

      switch (booking.bookingType) {
        case 'food':
          response = await foodBookingAPI.addReview(booking._id, reviewData);
          break;
        case 'event':
          response = await eventBookingAPI.addReview(booking._id, reviewData);
          break;
        case 'hotel':
          response = await hotelBookingAPI.addReview(booking._id, reviewData);
          break;
        case 'tour':
          response = await tourGuideBookingAPI.addReview(booking._id, {
            ...reviewData,
            tour_guide_rating: reviewData.rating
          });
          break;
      }

      if (response.success) {
        alert('Review added successfully!');
        navigate('/tourist/dashboard');
      }
    } catch (error) {
      console.error('Review error:', error);
      alert('Failed to add review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-2xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/tourist/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeftIcon className="w-6 h-6 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Add Review</h1>
              <p className="text-gray-600">Share your experience</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Booking Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">{booking.icon}</span>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">{booking.label}</h3>
              <p className="text-gray-600 text-sm">
                Order ID: {booking.booking_number || booking.order_number || booking._id.slice(-8)}
              </p>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-orange-600">
                ${booking.total_amount?.toFixed(2) || '0.00'}
              </div>
              <div className="text-sm text-gray-500">Total Amount</div>
            </div>
          </div>
        </div>

        {/* Review Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">How was your experience?</h2>
          
          <div className="space-y-6">
            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Overall Rating
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewData({...reviewData, rating: star})}
                    className="focus:outline-none transition-transform hover:scale-110"
                  >
                    <StarIcon
                      className={`w-10 h-10 ${
                        star <= reviewData.rating
                          ? 'text-yellow-500 fill-yellow-500'
                          : 'text-gray-300 hover:text-yellow-400'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-sm text-gray-500 mt-2">
                {reviewData.rating === 1 && 'Poor'}
                {reviewData.rating === 2 && 'Fair'}
                {reviewData.rating === 3 && 'Good'}
                {reviewData.rating === 4 && 'Very Good'}
                {reviewData.rating === 5 && 'Excellent'}
              </p>
            </div>

            {/* Review Text */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Your Review
              </label>
              <textarea
                value={reviewData.review}
                onChange={(e) => setReviewData({...reviewData, review: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                rows="6"
                placeholder="Share your experience with other customers. What did you like? What could be improved?"
                required
              />
              <p className="text-sm text-gray-500 mt-2">
                {reviewData.review.length}/500 characters
              </p>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={() => navigate('/tourist/dashboard')}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={submitReview}
                disabled={loading || !reviewData.review.trim()}
                className="flex-1 btn-primary py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <>
                    <CheckCircleIcon className="w-5 h-5" />
                    Submit Review
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewPage;