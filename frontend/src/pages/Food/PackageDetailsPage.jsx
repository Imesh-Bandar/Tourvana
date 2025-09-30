import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeftIcon,
  StarIcon,
  MapPinIcon,
  ClockIcon,
  ShoppingCartIcon,
  HeartIcon,
  ShareIcon,
  CheckIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { getUnsplashImage, getCategoryIcon } from '../../utils/imageUtils';

const PackageDetailsPage = () => {
  const { packageId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [packageData, setPackageData] = useState(location.state?.package || null);
  const [loading, setLoading] = useState(!packageData);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (!packageData) {
      // Fetch package details if not passed via state
      fetchPackageDetails();
    }
  }, [packageId, packageData]);

  const fetchPackageDetails = async () => {
    try {
      setLoading(true);
      // Add API call to fetch package details
      // const response = await foodPackageAPI.getPackageDetails(packageId);
      // if (response.success) {
      //   setPackageData(response.data.package);
      // }
    } catch (error) {
      console.error('Error fetching package details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookPackage = () => {
    navigate('/package-booking', { state: { package: packageData } });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!packageData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Package Not Found</h2>
          <p className="text-gray-600 mb-6">The package you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/food-packages')}
            className="btn-primary px-6 py-3 font-semibold"
          >
            Browse Packages
          </button>
        </div>
      </div>
    );
  }

  const packageImage = getUnsplashImage('food', 1200, 400, 'food-package');
  const discount = packageData.discounted_price ? 
    Math.round(((packageData.total_price - packageData.discounted_price) / packageData.total_price) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Package Image */}
      <div className="relative">
        <div className="h-96 relative overflow-hidden">
          <img
            src={packageData.image_url || packageImage}
            alt={packageData.display_name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
          
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="absolute top-6 left-6 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors"
          >
            <ArrowLeftIcon className="w-6 h-6 text-gray-800" />
          </button>

          {/* Action Buttons */}
          <div className="absolute top-6 right-6 flex gap-3">
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className="p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors"
            >
              {isFavorite ? (
                <HeartSolidIcon className="w-6 h-6 text-red-500" />
              ) : (
                <HeartIcon className="w-6 h-6 text-gray-800" />
              )}
            </button>
            <button className="p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors">
              <ShareIcon className="w-6 h-6 text-gray-800" />
            </button>
          </div>

          {/* Package Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center gap-3 mb-4">
                {discount > 0 && (
                  <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-bold bg-red-500 text-white">
                    {discount}% OFF
                  </span>
                )}
                <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold ${
                  packageData.is_available 
                    ? 'bg-green-500/90 text-white' 
                    : 'bg-red-500/90 text-white'
                }`}>
                  {packageData.is_available ? '✓ Available' : '✗ Unavailable'}
                </span>
              </div>
              
              <h1 className="text-4xl font-bold mb-2">
                {packageData.display_name || packageData.package_name}
              </h1>
              <p className="text-lg opacity-90 mb-4">
                {packageData.description || 'Delicious meal package with multiple items'}
              </p>
              
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <StarIcon className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <span className="font-semibold">4.5</span>
                  <span className="opacity-75">(89 reviews)</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <ClockIcon className="w-5 h-5" />
                  <span>30-45 min preparation</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Package Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Provider Info */}
            {packageData.provider_id && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Restaurant Information</h3>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-orange-500 rounded-xl flex items-center justify-center">
                    <span className="text-white text-xl font-bold">
                      {packageData.provider_id.name?.charAt(0) || 'R'}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{packageData.provider_id.name}</h4>
                    <p className="text-gray-600 text-sm">
                      {packageData.provider_id.description || 'Quality food provider'}
                    </p>
                    {packageData.provider_id.location && (
                      <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                        <MapPinIcon className="w-4 h-4" />
                        {packageData.provider_id.location}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Package Items */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">What's Included</h3>
              <div className="space-y-3">
                {packageData.food_items?.map((item, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      <span className="text-orange-600 font-bold">x{item.quantity}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">
                        {item.item_id?.name || 'Food Item'}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {item.item_id?.description || 'Delicious food item'}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-orange-600">
                        ${((item.item_id?.price || 10) * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  </div>
                )) || (
                  <div className="text-center py-8 text-gray-500">
                    <p>Package items information not available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Package Features */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Package Features</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-green-500" />
                  <span className="text-gray-700">Fresh Ingredients</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-green-500" />
                  <span className="text-gray-700">Fast Delivery</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-green-500" />
                  <span className="text-gray-700">Quality Guarantee</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-green-500" />
                  <span className="text-gray-700">Special Packaging</span>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Package Summary</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Package Price</span>
                  {packageData.discounted_price ? (
                    <div className="text-right">
                      <div className="text-sm line-through text-gray-400">
                        ${parseFloat(packageData.total_price).toFixed(2)}
                      </div>
                      <div className="font-semibold text-orange-600">
                        ${parseFloat(packageData.discounted_price).toFixed(2)}
                      </div>
                    </div>
                  ) : (
                    <span className="font-semibold text-orange-600">
                      ${parseFloat(packageData.total_price).toFixed(2)}
                    </span>
                  )}
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Delivery Fee</span>
                  <span className="font-semibold">$3.99</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-semibold">
                    ${(((packageData.discounted_price || packageData.total_price) + 3.99) * 0.08).toFixed(2)}
                  </span>
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Total</span>
                    <span className="text-2xl font-bold text-orange-600">
                      ${(((packageData.discounted_price || packageData.total_price) + 3.99) * 1.08).toFixed(2)}
                    </span>
                  </div>
                </div>

                {discount > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="text-center">
                      <div className="text-green-600 font-semibold">You Save</div>
                      <div className="text-2xl font-bold text-green-600">
                        ${(packageData.total_price - packageData.discounted_price).toFixed(2)}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={handleBookPackage}
                disabled={!packageData.is_available}
                className="w-full btn-primary py-4 font-semibold text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingCartIcon className="w-5 h-5" />
                {packageData.is_available ? 'Book This Package' : 'Currently Unavailable'}
              </button>

              <div className="mt-4 text-center text-sm text-gray-500">
                <p>✓ Instant confirmation</p>
                <p>✓ Secure payment</p>
                <p>✓ 24/7 support</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageDetailsPage;