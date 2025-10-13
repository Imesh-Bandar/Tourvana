// import React, { useState, useEffect, useContext } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { AuthContext } from '../../context/AuthContext';
// import { searchAPI } from '../../services/api';
// import { toast } from 'react-hot-toast';
// import { getProviderImage, getProviderCoverImage, getCategoryGradient, getCategoryEmoji } from '../../utils/imageHelpers';
// import {
//   ArrowLeftIcon,
//   StarIcon,
//   MapPinIcon,
//   PhoneIcon,
//   EnvelopeIcon,
//   CalendarIcon,
//   UserGroupIcon,
//   ClockIcon,
//   CurrencyDollarIcon,
//   HeartIcon,
//   ShareIcon,
//   PhotoIcon,
//   CheckBadgeIcon
// } from '@heroicons/react/24/outline';
// import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

// const ProviderDetailsPage = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const { user } = useContext(AuthContext);

//   const [provider, setProvider] = useState(null);
//   const [services, setServices] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [isFavorited, setIsFavorited] = useState(false);
//   const [coverImage, setCoverImage] = useState(null);
//   useEffect(() => {
//     fetchProviderDetails();
//   }, [id]);

//   const fetchProviderDetails = async () => {
//     try {
//       setLoading(true);

//       const response = await searchAPI.getProviderProfile(id);

//       if (response.success) {
//         setProvider(response.data.provider);
//         setServices(response.data.services || []);

//         // Set cover image - use gallery image if available, otherwise generate one
//         const galleryImages = response.data.provider?.roles?.[response.data.provider.primary_role]?.gallery;
//         if (galleryImages && galleryImages.length > 0) {
//           setCoverImage(galleryImages[0]);
//         } else {
//           // Generate a high-quality cover image based on provider type
//           const coverImageUrl = getProviderCoverImage(
//             response.data.provider.primary_role,
//             response.data.provider.name,
//             1920, // width
//             1080  // height
//           );
//           setCoverImage(coverImageUrl);
//         }
//       }
//     } catch (err) {
//       console.error('Error fetching provider details:', err);
//       setError('Failed to load provider details');
//       toast.error('Failed to load provider details');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleBookNow = () => {
//     if (!user) {
//       toast.error('Please login to book services');
//       navigate('/signin');
//       return;
//     }

//     if (user.primary_role !== 'tourist') {
//       toast.error('Only tourists can book services');
//       return;
//     }

//     navigate(`/booking/${id}`, { state: { provider } });
//   };

//   const handleFavorite = () => {
//     if (!user) {
//       toast.error('Please login to add to favorites');
//       navigate('/signin');
//       return;
//     }
//     setIsFavorited(!isFavorited);
//     toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites');
//   };

//   const handleShare = async () => {
//     if (navigator.share) {
//       try {
//         await navigator.share({
//           title: `${provider.name} - ${getRoleDisplayName(provider.primary_role)}`,
//           text: `Check out ${provider.name} on Tourvana!`,
//           url: window.location.href,
//         });
//       } catch (err) {
//         console.log('Error sharing:', err);
//       }
//     } else {
//       // Fallback: copy to clipboard
//       navigator.clipboard.writeText(window.location.href);
//       toast.success('Link copied to clipboard!');
//     }
//   };

//   const getRoleDisplayName = (role) => {
//     const roleNames = {
//       food_provider: 'Food Provider',
//       tour_guide: 'Tour Guide',
//       event_manager: 'Event Manager',
//       hotel_manager: 'Hotel Manager'
//     };
//     return roleNames[role] || role;
//   };

//   const getProviderSpecificInfo = () => {
//     if (!provider) return null;

//     switch (provider.primary_role) {
//       case 'food_provider':
//         return (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {provider.roles?.food_provider?.cuisine_types && (
//               <div>
//                 <h4 className="font-semibold text-gray-900 mb-2">Cuisine Types</h4>
//                 <div className="flex flex-wrap gap-2">
//                   {provider.roles.food_provider.cuisine_types.map((cuisine, index) => (
//                     <span key={index} className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
//                       {cuisine}
//                     </span>
//                   ))}
//                 </div>
//               </div>
//             )}
//             {provider.roles?.food_provider?.delivery_areas && (
//               <div>
//                 <h4 className="font-semibold text-gray-900 mb-2">Delivery Areas</h4>
//                 <p className="text-gray-700">{provider.roles.food_provider.delivery_areas.join(', ')}</p>
//               </div>
//             )}
//           </div>
//         );

//       case 'tour_guide':
//         return (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {provider.roles?.tour_guide?.specializations && (
//               <div>
//                 <h4 className="font-semibold text-gray-900 mb-2">Specializations</h4>
//                 <div className="flex flex-wrap gap-2">
//                   {provider.roles.tour_guide.specializations.map((spec, index) => (
//                     <span key={index} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
//                       {spec}
//                     </span>
//                   ))}
//                 </div>
//               </div>
//             )}
//             {provider.roles?.tour_guide?.languages_spoken && (
//               <div>
//                 <h4 className="font-semibold text-gray-900 mb-2">Languages</h4>
//                 <p className="text-gray-700">{provider.roles.tour_guide.languages_spoken.join(', ')}</p>
//               </div>
//             )}
//             {provider.roles?.tour_guide?.hourly_rate && (
//               <div>
//                 <h4 className="font-semibold text-gray-900 mb-2">Hourly Rate</h4>
//                 <p className="text-2xl font-bold text-orange-600">${provider.roles.tour_guide.hourly_rate}</p>
//               </div>
//             )}
//           </div>
//         );

//       case 'event_manager':
//         return (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {provider.roles?.event_manager?.organization_name && (
//               <div>
//                 <h4 className="font-semibold text-gray-900 mb-2">Organization</h4>
//                 <p className="text-gray-700">{provider.roles.event_manager.organization_name}</p>
//               </div>
//             )}
//             {provider.roles?.event_manager?.event_types && (
//               <div>
//                 <h4 className="font-semibold text-gray-900 mb-2">Event Types</h4>
//                 <div className="flex flex-wrap gap-2">
//                   {provider.roles.event_manager.event_types.map((type, index) => (
//                     <span key={index} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
//                       {type}
//                     </span>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </div>
//         );

//       case 'hotel_manager':
//         return (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {provider.roles?.hotel_manager?.hotel_name && (
//               <div>
//                 <h4 className="font-semibold text-gray-900 mb-2">Hotel Name</h4>
//                 <p className="text-gray-700">{provider.roles.hotel_manager.hotel_name}</p>
//               </div>
//             )}
//             {provider.roles?.hotel_manager?.star_rating && (
//               <div>
//                 <h4 className="font-semibold text-gray-900 mb-2">Star Rating</h4>
//                 <div className="flex items-center">
//                   {[...Array(provider.roles.hotel_manager.star_rating)].map((_, i) => (
//                     <StarIcon key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
//                   ))}
//                 </div>
//               </div>
//             )}
//             {provider.roles?.hotel_manager?.amenities && (
//               <div className="md:col-span-2">
//                 <h4 className="font-semibold text-gray-900 mb-2">Amenities</h4>
//                 <div className="flex flex-wrap gap-2">
//                   {provider.roles.hotel_manager.amenities.map((amenity, index) => (
//                     <span key={index} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
//                       {amenity}
//                     </span>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </div>
//         );

//       default:
//         return null;
//     }
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
//       </div>
//     );
//   }

//   if (error || !provider) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <div className="text-center">
//           <h2 className="text-2xl font-bold text-gray-900 mb-2">Provider not found</h2>
//           <p className="text-gray-600 mb-4">{error}</p>
//           <button
//             onClick={() => navigate('/providers')}
//             className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
//           >
//             Browse Providers
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Cover Page Hero Section */}
//       <div className="relative h-[70vh] min-h-[500px] overflow-hidden">
//         {/* Cover Image */}
//         <div
//           className="absolute inset-0 bg-cover bg-center bg-no-repeat"
//           style={{
//             backgroundImage: coverImage ? `url(${coverImage})` : `url(${getProviderCoverImage(provider?.primary_role, provider?.name, 1920, 1080)})`
//           }}
//         >
//           {/* Gradient Overlays */}
//           <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40"></div>
//           <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
//         </div>

//         {/* Navigation Header */}
//         <div className="relative z-10 bg-black/20 backdrop-blur-sm">
//           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
//             <div className="flex items-center justify-between">
//               <button
//                 onClick={() => navigate(-1)}
//                 className="flex items-center text-white hover:text-gray-200 transition-colors bg-black/30 backdrop-blur-sm px-4 py-2 rounded-lg"
//               >
//                 <ArrowLeftIcon className="w-5 h-5 mr-2" />
//                 Back
//               </button>

//               <div className="flex items-center gap-3">
//                 <button
//                   onClick={handleShare}
//                   className="p-2 text-white hover:text-gray-200 transition-colors bg-black/30 backdrop-blur-sm rounded-lg"
//                 >
//                   <ShareIcon className="w-5 h-5" />
//                 </button>
//                 <button
//                   onClick={handleFavorite}
//                   className="p-2 text-white hover:text-gray-200 transition-colors bg-black/30 backdrop-blur-sm rounded-lg"
//                 >
//                   {isFavorited ? (
//                     <HeartSolidIcon className="w-5 h-5 text-red-500" />
//                   ) : (
//                     <HeartIcon className="w-5 h-5" />
//                   )}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Provider Info Overlay */}
//         <div className="relative z-10 h-full flex items-end">
//           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-12">
//             <div className="flex flex-col lg:flex-row items-start lg:items-end gap-8">
//               {/* Profile Picture */}
//               <div className="flex-shrink-0">
//                 {provider.profile_picture ? (
//                   <img
//                     src={provider.profile_picture}
//                     alt={provider.name}
//                     className="w-32 h-32 lg:w-40 lg:h-40 rounded-full object-cover border-4 border-white shadow-2xl"
//                   />
//                 ) : (
//                   <div className="w-32 h-32 lg:w-40 lg:h-40 rounded-full bg-white flex items-center justify-center border-4 border-white shadow-2xl">
//                     <span className="text-4xl lg:text-5xl text-orange-600 font-bold">
//                       {provider.name?.charAt(0).toUpperCase()}
//                     </span>
//                   </div>
//                 )}
//               </div>

//               {/* Provider Details */}
//               <div className="flex-1 text-white">
//                 <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
//                   <div>
//                     <div className="flex items-center gap-3 mb-3">
//                       <h1 className="text-4xl lg:text-5xl font-bold">{provider.name}</h1>
//                       <span className={`px-4 py-2 rounded-full text-sm font-semibold bg-white/20 backdrop-blur-sm border border-white/30 ${getCategoryGradient(provider.primary_role)}`}>
//                         {getCategoryEmoji(provider.primary_role)} {getRoleDisplayName(provider.primary_role)}
//                       </span>
//                     </div>

//                     <div className="flex flex-wrap items-center gap-6 text-sm lg:text-base mb-6">
//                       <div className="flex items-center">
//                         <StarIcon className="w-5 h-5 mr-2 fill-yellow-400" />
//                         <span className="font-semibold">{provider.average_rating?.toFixed(1) || '4.5'}</span>
//                         <span className="ml-1 opacity-80">({provider.total_reviews || 0} reviews)</span>
//                       </div>

//                       {provider.location && (
//                         <div className="flex items-center">
//                           <MapPinIcon className="w-5 h-5 mr-2" />
//                           <span>{provider.location}</span>
//                         </div>
//                       )}

//                       {provider.contact_number && (
//                         <div className="flex items-center">
//                           <PhoneIcon className="w-5 h-5 mr-2" />
//                           <span>{provider.contact_number}</span>
//                         </div>
//                       )}

//                       {provider.email && (
//                         <div className="flex items-center">
//                           <EnvelopeIcon className="w-5 h-5 mr-2" />
//                           <span>{provider.email}</span>
//                         </div>
//                       )}
//                     </div>

//                     {/* Verification Badge */}
//                     {provider.is_verified && (
//                       <div className="flex items-center gap-2 mb-4">
//                         <CheckBadgeIcon className="w-5 h-5 text-green-400" />
//                         <span className="text-green-400 font-semibold">Verified Provider</span>
//                       </div>
//                     )}
//                   </div>

//                   {/* Action Buttons */}
//                   <div className="flex flex-col sm:flex-row gap-3">
//                     <button
//                       onClick={handleBookNow}
//                       className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
//                     >
//                       Book Now
//                     </button>
//                     <button
//                       onClick={() => document.getElementById('services-section').scrollIntoView({ behavior: 'smooth' })}
//                       className="bg-white/20 hover:bg-white/30 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 backdrop-blur-sm border border-white/30"
//                     >
//                       View Services
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {/* About Section */}
//         {provider.bio && (
//           <div className="bg-white rounded-lg shadow-md p-6 mb-8">
//             <h2 className="text-2xl font-bold text-gray-900 mb-4">About</h2>
//             <p className="text-gray-700 leading-relaxed">{provider.bio}</p>
//           </div>
//         )}

//         {/* Provider Specific Information */}
//         <div className="bg-white rounded-lg shadow-md p-6 mb-8">
//           <h2 className="text-2xl font-bold text-gray-900 mb-6">Service Information</h2>
//           {getProviderSpecificInfo()}
//         </div>

//         {/* Services */}
//         {services.length > 0 && (
//           <div id="services-section" className="bg-white rounded-lg shadow-md p-6">
//             <div className="flex items-center gap-3 mb-6">
//               <PhotoIcon className="w-6 h-6 text-orange-500" />
//               <h2 className="text-2xl font-bold text-gray-900">Services & Offerings</h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//               {services.map((service, index) => (
//                 <div key={service.id || index} className="group border rounded-lg p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
//                   <h3 className="font-semibold text-lg text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">{service.name}</h3>
//                   <p className="text-gray-600 text-sm mb-4 line-clamp-3">{service.description}</p>

//                   <div className="flex items-center justify-between">
//                     <span className="text-xl font-bold text-orange-600">
//                       ${service.price?.toFixed(2) || '0.00'}
//                     </span>
//                     <span className={`px-3 py-1 rounded-full text-xs font-semibold ${service.availability
//                       ? 'bg-green-100 text-green-700 border border-green-200'
//                       : 'bg-red-100 text-red-700 border border-red-200'
//                       }`}>
//                       {service.availability ? 'Available' : 'Unavailable'}
//                     </span>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ProviderDetailsPage;




import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { searchAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import { getProviderImage, getProviderCoverImage, getCategoryGradient, getCategoryEmoji } from '../../utils/imageHelpers';
import {
  ArrowLeftIcon,
  StarIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  CalendarIcon,
  UserGroupIcon,
  ClockIcon,
  CurrencyDollarIcon,
  HeartIcon,
  ShareIcon,
  PhotoIcon,
  CheckBadgeIcon,
  SparklesIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

// ============================================
// MAIN COMPONENT
// ============================================

const ProviderDetailsPage = () => {
  // ============================================
  // HOOKS & CONTEXT
  // ============================================

  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  // ============================================
  // STATE MANAGEMENT
  // ============================================

  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [coverImage, setCoverImage] = useState(null);
  const [activeTab, setActiveTab] = useState('about'); // Tab navigation state
  const [imageLoaded, setImageLoaded] = useState(false); // Cover image loading state

  // ============================================
  // LIFECYCLE - Fetch Data on Mount
  // ============================================

  useEffect(() => {
    fetchProviderDetails();
  }, [id]);

  // ============================================
  // DATA FETCHING
  // ============================================

  /**
   * Fetches provider profile and services data
   * Sets cover image from gallery or generates placeholder
   */
  const fetchProviderDetails = async () => {
    try {
      setLoading(true);
      const response = await searchAPI.getProviderProfile(id);

      if (response.success) {
        setProvider(response.data.provider);
        setServices(response.data.services || []);

        // Set cover image priority: gallery > generated placeholder
        const galleryImages = response.data.provider?.roles?.[response.data.provider.primary_role]?.gallery;
        if (galleryImages && galleryImages.length > 0) {
          setCoverImage(galleryImages[0]);
        } else {
          const coverImageUrl = getProviderCoverImage(
            response.data.provider.primary_role,
            response.data.provider.name,
            1920,
            1080
          );
          setCoverImage(coverImageUrl);
        }
      }
    } catch (err) {
      console.error('Error fetching provider details:', err);
      setError('Failed to load provider details');
      toast.error('Failed to load provider details');
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // EVENT HANDLERS
  // ============================================

  /**
   * Handles booking navigation
   * Validates user authentication and role before proceeding
   */
  const handleBookNow = () => {
    if (!user) {
      toast.error('Please login to book services');
      navigate('/signin');
      return;
    }

    if (user.primary_role !== 'tourist') {
      toast.error('Only tourists can book services');
      return;
    }

    navigate(`/booking/${id}`, { state: { provider } });
  };

  /**
   * Toggles favorite status
   * Requires authentication
   */
  const handleFavorite = () => {
    if (!user) {
      toast.error('Please login to add to favorites');
      navigate('/signin');
      return;
    }
    setIsFavorited(!isFavorited);
    toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites', {
      icon: isFavorited ? '💔' : '❤️',
    });
  };

  /**
   * Handles share functionality
   * Uses native share API with clipboard fallback
   */
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${provider.name} - ${getRoleDisplayName(provider.primary_role)}`,
          text: `Check out ${provider.name} on Tourvana!`,
          url: window.location.href,
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.log('Error sharing:', err);
        }
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  /**
   * Initiates contact/message functionality
   */
  const handleContactProvider = () => {
    if (!user) {
      toast.error('Please login to contact provider');
      navigate('/signin');
      return;
    }
    toast.success('Opening chat...');
    // TODO: Implement chat functionality
  };

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================

  /**
   * Converts role slug to display name
   */
  const getRoleDisplayName = (role) => {
    const roleNames = {
      food_provider: 'Food Provider',
      tour_guide: 'Tour Guide',
      event_manager: 'Event Manager',
      hotel_manager: 'Hotel Manager'
    };
    return roleNames[role] || role;
  };

  /**
   * Smooth scroll to section
   */
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // ============================================
  // RENDER HELPERS - Role-Specific Information
  // ============================================

  /**
   * Renders role-specific information based on provider type
   * Returns JSX for each role's unique data
   */
  const getProviderSpecificInfo = () => {
    if (!provider) return null;

    const InfoCard = ({ title, children }) => (
      <div className="space-y-2">
        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
          <SparklesIcon className="w-4 h-4 text-orange-500" />
          {title}
        </h4>
        {children}
      </div>
    );

    switch (provider.primary_role) {
      case 'food_provider':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {provider.roles?.food_provider?.cuisine_types && (
              <InfoCard title="Cuisine Types">
                <div className="flex flex-wrap gap-2">
                  {provider.roles.food_provider.cuisine_types.map((cuisine, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-gradient-to-r from-orange-100 to-orange-50 text-orange-700 rounded-full text-sm font-medium border border-orange-200 hover:shadow-md transition-shadow"
                    >
                      {cuisine}
                    </span>
                  ))}
                </div>
              </InfoCard>
            )}
            {provider.roles?.food_provider?.delivery_areas && (
              <InfoCard title="Delivery Areas">
                <p className="text-gray-700 leading-relaxed">
                  {provider.roles.food_provider.delivery_areas.join(', ')}
                </p>
              </InfoCard>
            )}
          </div>
        );

      case 'tour_guide':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {provider.roles?.tour_guide?.specializations && (
              <InfoCard title="Specializations">
                <div className="flex flex-wrap gap-2">
                  {provider.roles.tour_guide.specializations.map((spec, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-gradient-to-r from-green-100 to-green-50 text-green-700 rounded-full text-sm font-medium border border-green-200 hover:shadow-md transition-shadow"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </InfoCard>
            )}
            {provider.roles?.tour_guide?.languages_spoken && (
              <InfoCard title="Languages Spoken">
                <div className="flex flex-wrap gap-2">
                  {provider.roles.tour_guide.languages_spoken.map((lang, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-200"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </InfoCard>
            )}
            {provider.roles?.tour_guide?.hourly_rate && (
              <InfoCard title="Hourly Rate">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-orange-600">
                    ${provider.roles.tour_guide.hourly_rate}
                  </span>
                  <span className="text-gray-500 text-sm">/hour</span>
                </div>
              </InfoCard>
            )}
          </div>
        );

      case 'event_manager':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {provider.roles?.event_manager?.organization_name && (
              <InfoCard title="Organization">
                <p className="text-gray-700 text-lg font-medium">
                  {provider.roles.event_manager.organization_name}
                </p>
              </InfoCard>
            )}
            {provider.roles?.event_manager?.event_types && (
              <InfoCard title="Event Types">
                <div className="flex flex-wrap gap-2">
                  {provider.roles.event_manager.event_types.map((type, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-gradient-to-r from-purple-100 to-purple-50 text-purple-700 rounded-full text-sm font-medium border border-purple-200 hover:shadow-md transition-shadow"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </InfoCard>
            )}
          </div>
        );

      case 'hotel_manager':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {provider.roles?.hotel_manager?.hotel_name && (
              <InfoCard title="Hotel Name">
                <p className="text-gray-700 text-lg font-medium">
                  {provider.roles.hotel_manager.hotel_name}
                </p>
              </InfoCard>
            )}
            {provider.roles?.hotel_manager?.star_rating && (
              <InfoCard title="Star Rating">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <StarIcon
                      key={i}
                      className={`w-6 h-6 transition-all ${i < provider.roles.hotel_manager.star_rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                        }`}
                    />
                  ))}
                  <span className="ml-2 text-gray-600 font-medium">
                    ({provider.roles.hotel_manager.star_rating} Star)
                  </span>
                </div>
              </InfoCard>
            )}
            {provider.roles?.hotel_manager?.amenities && (
              <div className="md:col-span-2">
                <InfoCard title="Amenities">
                  <div className="flex flex-wrap gap-2">
                    {provider.roles.hotel_manager.amenities.map((amenity, index) => (
                      <span
                        key={index}
                        className="px-3 py-1.5 bg-gradient-to-r from-blue-100 to-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-200 hover:shadow-md transition-shadow"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                </InfoCard>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  // ============================================
  // RENDER HELPERS - Service Card Component
  // ============================================

  /**
   * Reusable service card component
   */
  const ServiceCard = ({ service, index }) => (
    <div
      className="group relative bg-white border-2 border-gray-100 rounded-xl p-6 hover:border-orange-300 hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Hover gradient effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"></div>

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold text-lg text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-1">
            {service.name}
          </h3>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ml-2 ${service.availability
              ? 'bg-green-100 text-green-700 border border-green-200'
              : 'bg-red-100 text-red-700 border border-red-200'
            }`}>
            {service.availability ? '✓ Available' : '✕ Unavailable'}
          </span>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
          {service.description}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-baseline gap-1">
            <CurrencyDollarIcon className="w-5 h-5 text-orange-500" />
            <span className="text-2xl font-bold text-orange-600">
              {service.price?.toFixed(2) || '0.00'}
            </span>
          </div>
          <button
            onClick={handleBookNow}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-semibold hover:bg-orange-600 transition-colors opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300"
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );

  // ============================================
  // RENDER HELPERS - Statistics Component
  // ============================================

  /**
   * Statistics display component
   */
  const StatisticsSection = () => (
    <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-8 shadow-lg mb-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="text-center">
          <div className="text-3xl font-bold text-white mb-2">
            {provider.total_reviews || 0}
          </div>
          <div className="text-orange-100 text-sm">Total Reviews</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-white mb-2">
            {provider.average_rating?.toFixed(1) || '4.5'}★
          </div>
          <div className="text-orange-100 text-sm">Average Rating</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-white mb-2">
            {services.length}
          </div>
          <div className="text-orange-100 text-sm">Services</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-white mb-2">
            {provider.years_experience || '5+'}
          </div>
          <div className="text-orange-100 text-sm">Years Experience</div>
        </div>
      </div>
    </div>
  );

  // ============================================
  // LOADING STATE
  // ============================================

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading provider details...</p>
        </div>
      </div>
    );
  }

  // ============================================
  // ERROR STATE
  // ============================================

  if (error || !provider) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">😔</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Provider Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The provider you are looking for does not exist.'}</p>
          <button
            onClick={() => navigate('/providers')}
            className="bg-orange-500 text-white px-8 py-3 rounded-lg hover:bg-orange-600 transition-colors font-semibold inline-flex items-center gap-2"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            Browse All Providers
          </button>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ============================================ */}
      {/* HERO SECTION - Cover Image with Provider Info */}
      {/* ============================================ */}

      <div className="relative h-[75vh] min-h-[600px] overflow-hidden">
        {/* Cover Image Background */}
        <div
          className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-700 ${imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          style={{
            backgroundImage: coverImage ? `url(${coverImage})` : `url(${getProviderCoverImage(provider?.primary_role, provider?.name, 1920, 1080)}`
          }}
        >
          <img
            src={coverImage || getProviderCoverImage(provider?.primary_role, provider?.name, 1920, 1080)}
            alt=""
            className="hidden"
            onLoad={() => setImageLoaded(true)}
          />

          {/* Multi-layer gradient overlays for depth */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/40"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-orange-900/20 to-transparent"></div>
        </div>

        {/* Navigation Header */}
        <div className="relative z-10 bg-black/20 backdrop-blur-md border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              {/* Back Button */}
              <button
                onClick={() => navigate(-1)}
                className="flex items-center text-white hover:text-orange-300 transition-all duration-200 bg-black/30 backdrop-blur-sm px-4 py-2 rounded-lg hover:bg-black/50 group"
              >
                <ArrowLeftIcon className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
                <span className="font-medium">Back</span>
              </button>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleContactProvider}
                  className="hidden md:flex items-center gap-2 px-4 py-2 text-white hover:text-orange-300 transition-colors bg-black/30 backdrop-blur-sm rounded-lg hover:bg-black/50"
                  title="Contact Provider"
                >
                  <ChatBubbleLeftRightIcon className="w-5 h-5" />
                  <span className="text-sm font-medium">Contact</span>
                </button>
                <button
                  onClick={handleShare}
                  className="p-2 text-white hover:text-orange-300 transition-all duration-200 bg-black/30 backdrop-blur-sm rounded-lg hover:bg-black/50 hover:scale-110"
                  title="Share"
                >
                  <ShareIcon className="w-5 h-5" />
                </button>
                <button
                  onClick={handleFavorite}
                  className="p-2 text-white transition-all duration-200 bg-black/30 backdrop-blur-sm rounded-lg hover:bg-black/50 hover:scale-110"
                  title={isFavorited ? 'Remove from Favorites' : 'Add to Favorites'}
                >
                  {isFavorited ? (
                    <HeartSolidIcon className="w-5 h-5 text-red-500 animate-pulse" />
                  ) : (
                    <HeartIcon className="w-5 h-5 hover:text-red-400" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Provider Info Overlay */}
        <div className="relative z-10 h-full flex items-end">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-16">
            <div className="flex flex-col lg:flex-row items-start lg:items-end gap-8">

              {/* Profile Picture */}
              <div className="flex-shrink-0 animate-fadeIn">
                {provider.profile_picture ? (
                  <img
                    src={provider.profile_picture}
                    alt={provider.name}
                    className="w-36 h-36 lg:w-44 lg:h-44 rounded-2xl object-cover border-4 border-white shadow-2xl ring-4 ring-orange-500/50 hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-36 h-36 lg:w-44 lg:h-44 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center border-4 border-white shadow-2xl ring-4 ring-orange-500/50">
                    <span className="text-5xl lg:text-6xl text-white font-bold">
                      {provider.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              {/* Provider Details */}
              <div className="flex-1 text-white animate-slideUp">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                  <div className="flex-1">
                    {/* Name and Role Badge */}
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold drop-shadow-lg">
                        {provider.name}
                      </h1>
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold bg-white/20 backdrop-blur-md border-2 border-white/30 hover:bg-white/30 transition-colors ${getCategoryGradient(provider.primary_role)}`}>
                        {getCategoryEmoji(provider.primary_role)} {getRoleDisplayName(provider.primary_role)}
                      </span>
                    </div>

                    {/* Verification Badge */}
                    {provider.is_verified && (
                      <div className="flex items-center gap-2 mb-4 animate-pulse">
                        <CheckBadgeIcon className="w-6 h-6 text-green-400" />
                        <span className="text-green-400 font-semibold">Verified Provider</span>
                      </div>
                    )}

                    {/* Contact Information Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm lg:text-base mb-6">
                      {/* Rating */}
                      <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 border border-white/20">
                        <StarIcon className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                        <span className="font-bold">{provider.average_rating?.toFixed(1) || '4.5'}</span>
                        <span className="opacity-80">({provider.total_reviews || 0} reviews)</span>
                      </div>

                      {/* Location */}
                      {provider.location && (
                        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 border border-white/20">
                          <MapPinIcon className="w-5 h-5 flex-shrink-0" />
                          <span className="truncate">{provider.location}</span>
                        </div>
                      )}

                      {/* Phone */}
                      {provider.contact_number && (
                        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 border border-white/20">
                          <PhoneIcon className="w-5 h-5 flex-shrink-0" />
                          <span className="truncate">{provider.contact_number}</span>
                        </div>
                      )}

                      {/* Email */}
                      {provider.email && (
                        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 border border-white/20">
                          <EnvelopeIcon className="w-5 h-5 flex-shrink-0" />
                          <span className="truncate">{provider.email}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Call-to-Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 lg:flex-col xl:flex-row">
                    <button
                      onClick={handleBookNow}
                      className="group bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-200 transform hover:scale-105 hover:shadow-2xl shadow-lg relative overflow-hidden"
                    >
                      <span className="relative z-10 flex items-center justify-center gap-2">
                        <CalendarIcon className="w-5 h-5" />
                        Book Now
                      </span>
                      <div className="absolute inset-0 bg-white/20 transform translate-y-full group-hover:translate-y-0 transition-transform duration-200"></div>
                    </button>
                    <button
                      onClick={() => scrollToSection('services-section')}
                      className="bg-white/20 hover:bg-white/30 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-200 backdrop-blur-sm border-2 border-white/30 hover:border-white/50 hover:shadow-xl"
                    >
                      View Services
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================ */}
      {/* CONTENT SECTIONS */}
      {/* ============================================ */}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* Statistics Section */}
        <StatisticsSection />

        {/* About Section */}
        {provider.bio && (
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-orange-100 rounded-lg">
                <UserGroupIcon className="w-6 h-6 text-orange-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">About</h2>
            </div>
            <p className="text-gray-700 leading-relaxed text-lg">{provider.bio}</p>
          </div>
        )}

        {/* Provider Specific Information */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-gray-100 hover:shadow-xl transition-shadow">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-orange-100 rounded-lg">
              <SparklesIcon className="w-6 h-6 text-orange-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900">Service Information</h2>
          </div>
          {getProviderSpecificInfo()}
        </div>

        {/* Services Section */}
        {services.length > 0 && (
          <div id="services-section" className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 scroll-mt-20">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-orange-100 rounded-lg">
                <PhotoIcon className="w-6 h-6 text-orange-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">Services & Offerings</h2>
              <span className="ml-auto bg-orange-100 text-orange-700 px-4 py-2 rounded-full font-semibold text-sm">
                {services.length} {services.length === 1 ? 'Service' : 'Services'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service, index) => (
                <ServiceCard key={service.id || index} service={service} index={index} />
              ))}
            </div>
          </div>
        )}

        {/* Empty State for No Services */}
        {services.length === 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-12 border border-gray-100 text-center">
            <PhotoIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Services Available</h3>
            <p className="text-gray-600">This provider hasn't added any services yet. Check back later!</p>
          </div>
        )}
      </div>

      {/* ============================================ */}
      {/* FLOATING ACTION BUTTON (Mobile) */}
      {/* ============================================ */}

      <div className="lg:hidden fixed bottom-6 right-6 z-50">
        <button
          onClick={handleBookNow}
          className="bg-orange-500 hover:bg-orange-600 text-white p-4 rounded-full shadow-2xl hover:shadow-orange-500/50 transition-all duration-200 transform hover:scale-110"
        >
          <CalendarIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

// ============================================
// EXPORT
// ============================================

export default ProviderDetailsPage;