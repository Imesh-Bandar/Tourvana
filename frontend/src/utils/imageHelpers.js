/**
 * Image Helper Utilities for Tourvana
 * Provides Unsplash image URLs and fallback emojis for various categories
 */

// Unsplash Image Generators
export const getUnsplashImage = (category, seed = null) => {
  const queries = {
    food: 'restaurant,food,cuisine,dining',
    restaurant: 'restaurant,food,chef,dining',
    event: 'event,party,celebration,venue',
    hotel: 'hotel,resort,luxury,accommodation',
    tour: 'travel,tourism,adventure,landscape',
    'tour-guide': 'travel,guide,tourism,adventure',
    service: 'business,service,professional',
    profile: 'professional,person,portrait',
    default: 'abstract,colorful,modern'
  };

  const query = queries[category] || queries.default;
  const seedValue = seed || Math.floor(Math.random() * 10000);

  return `https://source.unsplash.com/800x600/?${query}&sig=${seedValue}`;
};

// High-quality cover image generator with better parameters
export const getHighQualityCoverImage = (category, seed = null, width = 1920, height = 1080) => {
  const coverQueries = {
    food: 'restaurant,chef,kitchen,fine-dining,gourmet',
    restaurant: 'restaurant,chef,kitchen,fine-dining,gourmet',
    event: 'event,party,celebration,venue,wedding',
    hotel: 'hotel,resort,luxury,accommodation,spa',
    tour: 'travel,tourism,adventure,landscape,nature',
    'tour-guide': 'travel,guide,tourism,adventure,exploration',
    service: 'business,service,professional,office',
    profile: 'professional,person,portrait,business',
    default: 'abstract,modern,minimal,professional'
  };

  const query = coverQueries[category] || coverQueries.default;
  const seedValue = seed || Math.floor(Math.random() * 10000);

  // Use higher quality parameters similar to the Unsplash premium image
  return `https://source.unsplash.com/${width}x${height}/?${query}&auto=format&fit=crop&q=80&ixlib=rb-4.1.0&sig=${seedValue}`;
};

// Category-specific image getters
export const getFoodImage = (cuisine, name) => {
  const cuisineQuery = cuisine ? `${cuisine},food,restaurant` : 'food,restaurant,cuisine';
  const seed = name ? name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) : Math.random() * 1000;
  return `https://source.unsplash.com/800x600/?${cuisineQuery}&sig=${seed}`;
};

export const getHotelImage = (name) => {
  const seed = name ? name.charCodeAt(0) : Math.random() * 1000;
  return `https://source.unsplash.com/800x600/?hotel,luxury,resort&sig=${seed}`;
};

export const getEventImage = (eventType, name) => {
  const eventQuery = eventType ? `${eventType},event` : 'event,celebration,party';
  const seed = name ? name.charCodeAt(0) : Math.random() * 1000;
  return `https://source.unsplash.com/800x600/?${eventQuery}&sig=${seed}`;
};

export const getTourImage = (destination, name) => {
  const tourQuery = destination ? `${destination},travel,tourism` : 'travel,adventure,tourism';
  const seed = name ? name.charCodeAt(0) : Math.random() * 1000;
  return `https://source.unsplash.com/800x600/?${tourQuery}&sig=${seed}`;
};

// Role-based provider images
export const getProviderImage = (role, name) => {
  const roleQueries = {
    food_provider: 'restaurant,chef,food,dining',
    tour_guide: 'travel,guide,adventure,tourism',
    event_manager: 'event,party,celebration,venue',
    hotel_manager: 'hotel,resort,luxury,accommodation'
  };

  const query = roleQueries[role] || 'business,professional';
  const seed = name ? name.charCodeAt(0) : Math.random() * 1000;
  return `https://source.unsplash.com/800x600/?${query}&sig=${seed}`;
};

// High-quality provider cover images
export const getProviderCoverImage = (role, name, width = 1920, height = 1080) => {
  const roleMapping = {
    food_provider: 'food',
    tour_guide: 'tour',
    event_manager: 'event',
    hotel_manager: 'hotel'
  };

  const category = roleMapping[role] || 'default';
  const seed = name ? name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) : Math.random() * 10000;

  return getHighQualityCoverImage(category, seed, width, height);
};

// Emoji fallbacks for categories
export const getCategoryEmoji = (category) => {
  const emojis = {
    food: '🍔',
    restaurant: '🍽️',
    event: '🎉',
    hotel: '🏨',
    tour: '🗺️',
    'tour-guide': '🧭',
    food_provider: '👨‍🍳',
    tour_guide: '🧳',
    event_manager: '🎊',
    hotel_manager: '🏛️',
    tourist: '✈️',
    admin: '👑',
    service: '⚙️',
    booking: '📅',
    profile: '👤',
    default: '📦'
  };

  return emojis[category] || emojis.default;
};

// Status emojis
export const getStatusEmoji = (status) => {
  const statusEmojis = {
    pending: '⏳',
    confirmed: '✅',
    in_progress: '🔄',
    completed: '✔️',
    cancelled: '❌',
    rejected: '🚫',
    active: '🟢',
    inactive: '🔴',
    verified: '✓',
    unverified: '⚠️'
  };

  return statusEmojis[status] || '📍';
};

// Generate gradient classes based on category
export const getCategoryGradient = (category) => {
  const gradients = {
    food: 'from-orange-500 to-red-500',
    event: 'from-purple-500 to-pink-500',
    hotel: 'from-blue-500 to-cyan-500',
    tour: 'from-green-500 to-teal-500',
    admin: 'from-violet-500 to-purple-600',
    tourist: 'from-blue-500 to-indigo-600',
    default: 'from-gray-500 to-gray-600'
  };

  return gradients[category] || gradients.default;
};

// Get badge color classes
export const getBadgeColor = (type) => {
  const colors = {
    food: 'bg-orange-100 text-orange-700 border-orange-200',
    event: 'bg-purple-100 text-purple-700 border-purple-200',
    hotel: 'bg-blue-100 text-blue-700 border-blue-200',
    tour: 'bg-green-100 text-green-700 border-green-200',
    success: 'bg-green-100 text-green-700 border-green-200',
    warning: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    error: 'bg-red-100 text-red-700 border-red-200',
    info: 'bg-blue-100 text-blue-700 border-blue-200',
    default: 'bg-gray-100 text-gray-700 border-gray-200'
  };

  return colors[type] || colors.default;
};

// Get status badge color
export const getStatusBadgeColor = (status) => {
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
    in_progress: 'bg-purple-100 text-purple-700 border-purple-200',
    completed: 'bg-green-100 text-green-700 border-green-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
    active: 'bg-green-100 text-green-700 border-green-200',
    inactive: 'bg-gray-100 text-gray-700 border-gray-200'
  };

  return statusColors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
};

// Image error handler
export const handleImageError = (e, fallbackSrc = null) => {
  if (fallbackSrc) {
    e.target.src = fallbackSrc;
  } else {
    // Hide image and show next sibling (usually an emoji fallback)
    e.target.style.display = 'none';
    if (e.target.nextSibling) {
      e.target.nextSibling.style.display = 'flex';
    }
  }
};

export default {
  getUnsplashImage,
  getHighQualityCoverImage,
  getFoodImage,
  getHotelImage,
  getEventImage,
  getTourImage,
  getProviderImage,
  getProviderCoverImage,
  getCategoryEmoji,
  getStatusEmoji,
  getCategoryGradient,
  getBadgeColor,
  getStatusBadgeColor,
  handleImageError
};
