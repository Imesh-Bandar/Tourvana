import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { foodProviderAPI } from '../../services/api';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import StartChatButton from '../../components/Chat/StartChatButton';
import {
  ArrowLeftIcon,
  ClockIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  ShoppingCartIcon,
  StarIcon,
  CheckIcon,
  TagIcon
} from '@heroicons/react/24/outline';

const PackageDetailsPage = () => {
  const { packageId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    fetchPackageDetails();
  }, [packageId]);

  const fetchPackageDetails = async () => {
    try {
      setLoading(true);

      // Use the correct API endpoint for package details
      const response = await foodProviderAPI.getPackageByIdPublic(packageId);

      if (response.success) {
        setPackageData(response.data);
      } else {
        toast.error('Package not found');
        navigate('/browse/food');
      }
    } catch (error) {
      console.error('Error fetching package details:', error);
      toast.error('Failed to load package details');
      navigate('/browse/food');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    if (typeof price === 'object' && price?.$numberDecimal) {
      return parseFloat(price.$numberDecimal).toFixed(2);
    }
    return parseFloat(price || 0).toFixed(2);
  };

  const addToCart = async () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      navigate('/signin');
      return;
    }

    try {
      setAddingToCart(true);

      const cartItem = {
        item_type: 'package',
        item_id: packageData._id,
        quantity: 1,
        special_instructions: ''
      };

      const response = await api.cart.addToCart(cartItem);

      if (response.success) {
        toast.success(`${packageData.display_name || packageData.package_name} added to cart`);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error(error.message || 'Failed to add package to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const bookPackage = () => {
    if (!user) {
      toast.error('Please login to book this package');
      navigate('/signin');
      return;
    }

    navigate('/package-booking', {
      state: {
        packageData,
        provider: packageData.provider_id
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading package details...</p>
        </div>
      </div>
    );
  }

  if (!packageData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Package Not Found</h2>
          <p className="text-gray-600 mb-4">The package you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/browse/food')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Browse Food Packages
          </button>
        </div>
      </div>
    );
  }

  const originalPrice = formatPrice(packageData.total_price);
  const discountedPrice = formatPrice(packageData.discounted_price);
  const hasDiscount = packageData.discounted_price && parseFloat(discountedPrice) < parseFloat(originalPrice);
  const savings = hasDiscount ? (parseFloat(originalPrice) - parseFloat(discountedPrice)).toFixed(2) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            <span>Back</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Package Image */}
          <div className="space-y-4">
            <div className="relative">
              <img
                src={packageData.image_url || 'https://via.placeholder.com/600x400?text=Package+Image'}
                alt={packageData.display_name || packageData.package_name}
                className="w-full h-96 object-cover rounded-xl shadow-lg"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/600x400?text=Package+Image';
                }}
              />
              {!packageData.is_available && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-xl">
                  <span className="text-white text-xl font-bold">Currently Unavailable</span>
                </div>
              )}
            </div>
          </div>

          {/* Package Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {packageData.display_name || packageData.package_name}
              </h1>

              {/* Provider Info */}
              {packageData.provider_id && (
                <div className="flex items-center text-gray-600 mb-4">
                  <span className="text-sm">By </span>
                  <span className="font-medium text-orange-600 ml-1">
                    {packageData.provider_id.roles?.food_provider?.business_name || packageData.provider_id.name}
                  </span>
                </div>
              )}

              {/* Package Type */}
              <div className="inline-flex items-center px-3 py-1 bg-orange-100 text-orange-800 text-sm font-medium rounded-full mb-4">
                <TagIcon className="w-4 h-4 mr-1" />
                {packageData.package_type?.replace('_', ' ')?.toUpperCase() || 'MEAL PACKAGE'}
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg font-medium text-gray-900">Package Price</span>
                <div className="text-right">
                  {hasDiscount ? (
                    <div>
                      <div className="text-2xl font-bold text-orange-600">${discountedPrice}</div>
                      <div className="flex items-center space-x-2">
                        <span className="text-lg text-gray-500 line-through">${originalPrice}</span>
                        <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded">
                          Save ${savings}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-2xl font-bold text-orange-600">${originalPrice}</div>
                  )}
                </div>
              </div>
            </div>

            {/* Package Items */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Package Includes</h3>
              <div className="space-y-3">
                {packageData.food_items?.map((item, index) => {
                  // Skip items with null item_id
                  if (!item.item_id) return null;

                  return (
                    <div key={index} className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200">
                      <div className="flex items-center space-x-4">
                        {item.item_id.image_url && (
                          <img
                            src={item.item_id.image_url}
                            alt={item.item_id.name}
                            className="w-16 h-16 object-cover rounded-lg"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/64x64?text=Food';
                            }}
                          />
                        )}
                        <div>
                          <h4 className="font-medium text-gray-900">{item.item_id.name}</h4>
                          <p className="text-sm text-gray-600">{item.item_id.description}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                              {item.category_in_package}
                            </span>
                            {item.item_id.dietary_info?.map((info, idx) => (
                              <span key={idx} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                                {info.replace('_', ' ')}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">Qty: {item.quantity}</div>
                        <div className="text-sm text-gray-600">
                          ${formatPrice(item.item_id.price)} each
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4 pt-6 border-t">
              {packageData.is_available ? (
                <div className="space-y-3">
                  <div className="flex space-x-4">
                    <button
                      onClick={addToCart}
                      disabled={addingToCart}
                      className="flex-1 bg-gray-100 text-gray-900 px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center disabled:opacity-50"
                    >
                      <ShoppingCartIcon className="w-5 h-5 mr-2" />
                      {addingToCart ? 'Adding...' : 'Add to Cart'}
                    </button>
                    <button
                      onClick={bookPackage}
                      className="flex-1 bg-orange-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-orange-600 transition-colors"
                    >
                      Book Now
                    </button>
                  </div>

                  {/* Chat with Provider Button */}
                  {packageData?.provider_id && user && (user.primary_role === 'tourist' || user.role === 'tourist') && (
                    <StartChatButton
                      providerId={packageData.provider_id._id || packageData.provider_id}
                      providerName={packageData.provider_id.business_name || packageData.provider_id.name || 'Food Provider'}
                      variant="outline"
                      className="w-full"
                    />
                  )}
                </div>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                  <p className="text-red-700 font-medium">This package is currently unavailable</p>
                  <p className="text-red-600 text-sm mt-1">Please check back later or contact the provider</p>
                </div>
              )}
            </div>

            {/* Provider Contact */}
            {packageData.provider_id && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">Provider Contact</h4>
                <div className="space-y-1 text-sm text-gray-600">
                  <p>📧 {packageData.provider_id.email}</p>
                  <p>📞 {packageData.provider_id.contact_number}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageDetailsPage;