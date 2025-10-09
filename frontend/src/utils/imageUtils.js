/**
 * ========================================
 * IMAGE UTILITIES
 * ========================================
 * 
 * Helper functions for managing images in the app.
 * Provides:
 * - Dynamic image generation from Unsplash (free stock photos)
 * - Placeholder images when real images aren't available
 * - Image compression to save bandwidth
 * - Category-specific images and icons
 * 
 * WHY WE USE UNSPLASH:
 * - Free, high-quality stock photos
 * - Instant images without uploads
 * - Perfect for testing and demos
 * 
 * HOW TO USE:
 * import { getProviderImage, getCategoryIcon } from '../utils/imageUtils';
 * const imageUrl = getProviderImage('food_provider', 'italian');
 * const icon = getCategoryIcon('restaurant'); // Returns 🍔
 */

/**
 * Generate Unsplash image URL based on category and dimensions
 * @param {string} category - Image category (food, hotel, tour, event, etc.)
 * @param {number} width - Image width
 * @param {number} height - Image height
 * @param {string} specific - Specific search term
 * @returns {string} Unsplash image URL
 */
export const getUnsplashImage = (category, width = 400, height = 300, specific = '') => {
  const baseUrl = 'https://images.unsplash.com';

  const categoryKeywords = {
    food: ['food', 'restaurant', 'cuisine', 'meal', 'dining', 'chef', 'kitchen'],
    hotel: ['hotel', 'resort', 'accommodation', 'bedroom', 'luxury', 'hospitality'],
    tour: ['travel', 'tourism', 'guide', 'adventure', 'landscape', 'destination'],
    event: ['event', 'party', 'celebration', 'wedding', 'conference', 'gathering'],
    restaurant: ['restaurant', 'dining', 'food', 'cuisine', 'chef', 'kitchen'],
    travel: ['travel', 'vacation', 'journey', 'adventure', 'destination', 'explore'],
    business: ['business', 'office', 'professional', 'meeting', 'corporate'],
    nature: ['nature', 'landscape', 'outdoor', 'scenic', 'mountains', 'forest'],
    city: ['city', 'urban', 'architecture', 'skyline', 'buildings', 'street'],
    beach: ['beach', 'ocean', 'tropical', 'paradise', 'vacation', 'resort'],
    mountain: ['mountain', 'hiking', 'adventure', 'nature', 'landscape', 'peak'],
    culture: ['culture', 'art', 'museum', 'heritage', 'traditional', 'history']
  };

  const keywords = categoryKeywords[category] || ['travel', 'tourism'];
  const searchTerm = specific || keywords[Math.floor(Math.random() * keywords.length)];

  return `${baseUrl}/${width}x${height}/?${searchTerm}&auto=format&fit=crop&q=80`;
};

/**
 * Get category-specific image for provider cards
 * @param {string} providerRole - Provider role (food_provider, tour_guide, etc.)
 * @param {string} specificType - Specific type or cuisine
 * @returns {string} Image URL
 */
export const getProviderImage = (providerRole, specificType = '') => {
  const roleImageMap = {
    food_provider: () => getUnsplashImage('food', 400, 300, specificType || 'restaurant'),
    tour_guide: () => getUnsplashImage('tour', 400, 300, specificType || 'travel-guide'),
    event_manager: () => getUnsplashImage('event', 400, 300, specificType || 'event-planning'),
    hotel_manager: () => getUnsplashImage('hotel', 400, 300, specificType || 'luxury-hotel')
  };

  return roleImageMap[providerRole] ? roleImageMap[providerRole]() : getUnsplashImage('business', 400, 300);
};

/**
 * Get dashboard background images
 * @param {string} dashboardType - Type of dashboard
 * @returns {string} Background image URL
 */
export const getDashboardImage = (dashboardType) => {
  const dashboardImages = {
    tourist: getUnsplashImage('travel', 1920, 1080, 'vacation'),
    food_provider: getUnsplashImage('food', 1920, 1080, 'restaurant-kitchen'),
    tour_guide: getUnsplashImage('tour', 1920, 1080, 'tour-guide'),
    event_manager: getUnsplashImage('event', 1920, 1080, 'event-planning'),
    hotel_manager: getUnsplashImage('hotel', 1920, 1080, 'hotel-lobby'),
    admin: getUnsplashImage('business', 1920, 1080, 'office')
  };

  return dashboardImages[dashboardType] || getUnsplashImage('business', 1920, 1080);
};

/**
 * Get hero section images for different pages
 * @param {string} pageType - Type of page
 * @returns {string} Hero image URL
 */
export const getHeroImage = (pageType) => {
  const heroImages = {
    home: getUnsplashImage('travel', 1920, 800, 'beautiful-destination'),
    about: getUnsplashImage('business', 1920, 600, 'team'),
    contact: getUnsplashImage('business', 1920, 600, 'office'),
    food: getUnsplashImage('food', 1920, 600, 'delicious-food'),
    hotels: getUnsplashImage('hotel', 1920, 600, 'luxury-resort'),
    tours: getUnsplashImage('tour', 1920, 600, 'adventure-travel'),
    events: getUnsplashImage('event', 1920, 600, 'celebration')
  };

  return heroImages[pageType] || getUnsplashImage('travel', 1920, 600);
};

/**
 * Get category-specific icons/emojis
 * @param {string} category - Category name
 * @returns {string} Emoji icon
 */
export const getCategoryIcon = (category) => {
  const iconMap = {
    food_provider: '🍽️',
    tour_guide: '🗺️',
    event_manager: '🎉',
    hotel_manager: '🏨',
    restaurant: '🍔',
    cafe: '☕',
    fastfood: '🍟',
    italian: '🍝',
    asian: '🍜',
    mexican: '🌮',
    seafood: '🦐',
    bbq: '🍖',
    dessert: '🍰',
    beach: '🏖️',
    mountain: '⛰️',
    city: '🏙️',
    culture: '🏛️',
    adventure: '🚀',
    nature: '🌲',
    wedding: '💒',
    corporate: '🏢',
    birthday: '🎂',
    conference: '📊',
    luxury: '⭐',
    budget: '💰',
    family: '👨‍👩‍👧‍👦',
    business: '💼'
  };

  return iconMap[category] || '🏷️';
};

/**
 * Generate a fallback image with category-appropriate colors
 * @param {string} category - Category name
 * @param {number} width - Image width
 * @param {number} height - Image height
 * @returns {string} Data URL for SVG placeholder
 */
export const generatePlaceholderImage = (category, width = 400, height = 300) => {
  const colorSchemes = {
    food: { bg: '#f97316', text: '#ffffff' },
    hotel: { bg: '#3b82f6', text: '#ffffff' },
    tour: { bg: '#10b981', text: '#ffffff' },
    event: { bg: '#8b5cf6', text: '#ffffff' },
    default: { bg: '#6b7280', text: '#ffffff' }
  };

  const scheme = colorSchemes[category] || colorSchemes.default;
  const icon = getCategoryIcon(category);

  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="${scheme.bg}"/>
      <text x="50%" y="45%" font-family="Arial, sans-serif" font-size="48" fill="${scheme.text}" text-anchor="middle" dominant-baseline="middle">${icon}</text>
      <text x="50%" y="65%" font-family="Arial, sans-serif" font-size="16" fill="${scheme.text}" text-anchor="middle" dominant-baseline="middle">${category.toUpperCase()}</text>
    </svg>
  `;

  return `data:image/svg+xml;base64,${btoa(svg)}`;
};

/**
 * Get image with fallback handling
 * @param {string} primaryUrl - Primary image URL
 * @param {string} category - Category for fallback
 * @param {number} width - Image width
 * @param {number} height - Image height
 * @returns {object} Image source object with src and fallback
 */
export const getImageWithFallback = (primaryUrl, category, width = 400, height = 300) => {
  return {
    src: primaryUrl || getUnsplashImage(category, width, height),
    fallback: generatePlaceholderImage(category, width, height),
    onError: (e) => {
      if (e.target.src !== generatePlaceholderImage(category, width, height)) {
        e.target.src = generatePlaceholderImage(category, width, height);
      }
    }
  };
};

/**
 * Preload images for better performance
 * @param {string[]} imageUrls - Array of image URLs to preload
 */
export const preloadImages = (imageUrls) => {
  imageUrls.forEach(url => {
    const img = new Image();
    img.src = url;
  });
};

/**
 * Simple image compression utility
 * @param {File} file - The image file to compress
 * @param {Object} options - Compression options
 * @param {Number} options.maxSizeMB - Maximum size in MB
 * @param {Number} options.maxWidthOrHeight - Maximum width or height in pixels
 * @returns {Promise<Blob>} - Compressed image as blob
 */
export const compressImage = (file, options = { maxSizeMB: 1, maxWidthOrHeight: 1024 }) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;

      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Scale down to maxWidthOrHeight if needed
        if (width > options.maxWidthOrHeight || height > options.maxWidthOrHeight) {
          const ratio = Math.min(
            options.maxWidthOrHeight / width,
            options.maxWidthOrHeight / height
          );
          width *= ratio;
          height *= ratio;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to blob with quality 0.8 (80%)
        canvas.toBlob(
          (blob) => {
            if (blob) {
              // If the blob is still too large, compress more
              if (blob.size > options.maxSizeMB * 1024 * 1024) {
                // Try with lower quality
                canvas.toBlob(
                  (smallerBlob) => resolve(smallerBlob),
                  file.type,
                  0.6
                );
              } else {
                resolve(blob);
              }
            } else {
              reject(new Error('Canvas to Blob conversion failed'));
            }
          },
          file.type,
          0.8
        );
      };

      img.onerror = (error) => {
        reject(error);
      };
    };

    reader.onerror = (error) => {
      reject(error);
    };
  });
};
 
 
 


export default {
  getUnsplashImage,
  getProviderImage,
  getDashboardImage,
  getHeroImage,
  getCategoryIcon,
  generatePlaceholderImage,
  getImageWithFallback,
  preloadImages,
  compressImage
};