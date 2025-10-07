// Image utility functions for generating Unsplash images and placeholders
import {
  getUnsplashImage as getUnsplashImageUtil,
  getProviderUnsplashImage,
  getServiceUnsplashImage,
  getHeroUnsplashImage,
  getImageWithUnsplashFallback
} from './unsplashUtils.js';

/**
 * Generate Unsplash image URL based on category and dimensions
 * @param {string} category - Image category (food, hotel, tour, event, etc.)
 * @param {number} width - Image width
 * @param {number} height - Image height
 * @param {string} specific - Specific search term
 * @returns {string} Unsplash image URL
 */
export const getUnsplashImage = (category, width = 400, height = 300, specific = '') => {
  const size = `${width}x${height}`;
  return getUnsplashImageUtil(category, specific, size);
};

/**
 * Get category-specific image for provider cards
 * @param {string} providerRole - Provider role (food_provider, tour_guide, etc.)
 * @param {string} specificType - Specific type or cuisine
 * @returns {string} Image URL
 */
export const getProviderImage = (providerRole, specificType = '') => {
  return getProviderUnsplashImage({ role: providerRole, business_name: specificType }, 'medium');
};

/**
 * Get dashboard background images
 * @param {string} dashboardType - Type of dashboard
 * @returns {string} Background image URL
 */
export const getDashboardImage = (dashboardType) => {
  return getHeroUnsplashImage(dashboardType, 'hero');
};

/**
 * Get hero section images for different pages
 * @param {string} pageType - Type of page
 * @returns {string} Hero image URL
 */
export const getHeroImage = (pageType) => {
  return getHeroUnsplashImage(pageType, 'hero');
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
  const size = `${width}x${height}`;
  return getImageWithUnsplashFallback(primaryUrl, category, size);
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