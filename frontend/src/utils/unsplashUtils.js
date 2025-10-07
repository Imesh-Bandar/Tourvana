/**
 * Unsplash Image Utilities
 * Provides functions to generate Unsplash image URLs for different categories and contexts
 */

// Unsplash API configuration
const UNSPLASH_BASE_URL = 'https://source.unsplash.com';
const UNSPLASH_API_URL = 'https://api.unsplash.com';

// Image categories and their corresponding Unsplash queries
export const IMAGE_CATEGORIES = {
    // Provider types
    food_provider: {
        queries: ['restaurant', 'food', 'cuisine', 'meal', 'dining', 'kitchen'],
        default: 'restaurant,food,cuisine'
    },
    tour_guide: {
        queries: ['travel', 'tourism', 'adventure', 'destination', 'landscape', 'mountain'],
        default: 'travel,tourism,adventure'
    },
    event_manager: {
        queries: ['event', 'party', 'celebration', 'concert', 'wedding', 'conference'],
        default: 'event,party,celebration'
    },
    hotel_manager: {
        queries: ['hotel', 'resort', 'accommodation', 'luxury', 'room', 'lobby'],
        default: 'hotel,resort,accommodation'
    },

    // Service types
    food: {
        queries: ['food', 'meal', 'dish', 'cuisine', 'restaurant'],
        default: 'food,meal,dish'
    },
    food_menu: {
        queries: ['food', 'meal', 'dish', 'cuisine', 'restaurant'],
        default: 'food,meal,dish'
    },
    food_package: {
        queries: ['food', 'package', 'meal', 'combo', 'bundle'],
        default: 'food,package,meal'
    },
    event: {
        queries: ['event', 'party', 'celebration', 'concert', 'gathering'],
        default: 'event,party,celebration'
    },
    hotel_room: {
        queries: ['hotel', 'room', 'bedroom', 'accommodation', 'interior'],
        default: 'hotel,room,bedroom'
    },
    tour_package: {
        queries: ['travel', 'tourism', 'adventure', 'landscape', 'destination'],
        default: 'travel,tourism,adventure'
    },

    // General categories
    hero: {
        queries: ['travel', 'adventure', 'landscape', 'mountain', 'ocean', 'city'],
        default: 'travel,adventure,landscape'
    },
    dashboard: {
        queries: ['dashboard', 'analytics', 'chart', 'data', 'business'],
        default: 'dashboard,analytics,chart'
    },
    profile: {
        queries: ['profile', 'portrait', 'person', 'business', 'professional'],
        default: 'profile,portrait,person'
    }
};

// Image dimensions
export const IMAGE_SIZES = {
    thumbnail: '300x200',
    small: '400x300',
    medium: '600x400',
    large: '800x600',
    hero: '1200x800',
    full: '1920x1080'
};

/**
 * Generate Unsplash image URL
 * @param {string} category - Image category
 * @param {string} name - Optional name for seed
 * @param {string} size - Image size
 * @param {string} customQuery - Custom search query
 * @returns {string} Unsplash image URL
 */
export const getUnsplashImage = (category, name = '', size = 'medium', customQuery = '') => {
    const categoryConfig = IMAGE_CATEGORIES[category];
    if (!categoryConfig) {
        console.warn(`Unknown image category: ${category}`);
        return getUnsplashImage('hero', name, size, customQuery);
    }

    // Use custom query if provided, otherwise use category default
    const query = customQuery || categoryConfig.default;

    // Generate seed for consistent images
    const seed = name ? name.charCodeAt(0) + Math.floor(Math.random() * 1000) : Math.floor(Math.random() * 10000);

    return `${UNSPLASH_BASE_URL}/${size}/?${query}&sig=${seed}`;
};

/**
 * Get random image from category
 * @param {string} category - Image category
 * @param {string} size - Image size
 * @returns {string} Unsplash image URL
 */
export const getRandomUnsplashImage = (category, size = 'medium') => {
    const categoryConfig = IMAGE_CATEGORIES[category];
    if (!categoryConfig) {
        return getUnsplashImage('hero', '', size);
    }

    const randomQuery = categoryConfig.queries[Math.floor(Math.random() * categoryConfig.queries.length)];
    return getUnsplashImage(category, '', size, randomQuery);
};

/**
 * Get provider-specific image
 * @param {Object} provider - Provider object
 * @param {string} size - Image size
 * @returns {string} Unsplash image URL
 */
export const getProviderUnsplashImage = (provider, size = 'medium') => {
    if (!provider) return getUnsplashImage('hero', '', size);

    const category = provider.role || provider.primary_role;
    const name = provider.business_name || provider.organization_name || provider.hotel_name || provider.name;

    return getUnsplashImage(category, name, size);
};

/**
 * Get service-specific image
 * @param {Object} service - Service object
 * @param {string} size - Image size
 * @returns {string} Unsplash image URL
 */
export const getServiceUnsplashImage = (service, size = 'medium') => {
    if (!service) return getUnsplashImage('hero', '', size);

    const category = service.service_type || service.type;
    const name = service.name || service.title;

    return getUnsplashImage(category, name, size);
};

/**
 * Get hero image for pages
 * @param {string} page - Page name
 * @param {string} size - Image size
 * @returns {string} Unsplash image URL
 */
export const getHeroUnsplashImage = (page, size = 'hero') => {
    const pageImages = {
        home: 'travel,adventure,landscape,mountain,ocean',
        tourist: 'travel,dashboard,booking,calendar',
        food: 'restaurant,food,cuisine,meal',
        events: 'event,party,celebration,concert',
        hotels: 'hotel,resort,accommodation,luxury',
        tours: 'travel,tourism,adventure,destination'
    };

    const query = pageImages[page] || 'travel,adventure,landscape';
    return `${UNSPLASH_BASE_URL}/${size}/?${query}&sig=${Math.floor(Math.random() * 10000)}`;
};

/**
 * Get category icon with Unsplash background
 * @param {string} category - Category key
 * @param {string} size - Image size
 * @returns {Object} Object with icon and background image
 */
export const getCategoryWithImage = (category, size = 'medium') => {
    const categoryConfig = IMAGE_CATEGORIES[category];
    if (!categoryConfig) {
        return {
            icon: '🌟',
            backgroundImage: getUnsplashImage('hero', '', size)
        };
    }

    return {
        icon: getCategoryIcon(category),
        backgroundImage: getUnsplashImage(category, '', size)
    };
};

/**
 * Get category icon (fallback for when images fail)
 * @param {string} category - Category key
 * @returns {string} Emoji icon
 */
export const getCategoryIcon = (category) => {
    const icons = {
        food_provider: '🍔',
        tour_guide: '🗺️',
        event_manager: '🎉',
        hotel_manager: '🏨',
        food_menu: '🍽️',
        food_package: '📦',
        event: '🎪',
        hotel_room: '🛏️',
        tour_package: '🎒',
        hero: '🌟',
        dashboard: '📊',
        profile: '👤'
    };

    return icons[category] || '🌟';
};

/**
 * Generate multiple images for a category
 * @param {string} category - Image category
 * @param {number} count - Number of images to generate
 * @param {string} size - Image size
 * @returns {Array} Array of image URLs
 */
export const getMultipleUnsplashImages = (category, count = 5, size = 'medium') => {
    return Array.from({ length: count }, (_, index) =>
        getUnsplashImage(category, `image-${index}`, size)
    );
};

/**
 * Get image with fallback
 * @param {string} primaryImage - Primary image URL
 * @param {string} category - Fallback category
 * @param {string} size - Image size
 * @returns {Object} Object with image URL and error handler
 */
export const getImageWithUnsplashFallback = (primaryImage, category, size = 'medium') => {
    return {
        src: primaryImage || getUnsplashImage(category, '', size),
        onError: (e) => {
            if (e.target.src !== getUnsplashImage(category, '', size)) {
                e.target.src = getUnsplashImage(category, '', size);
            }
        }
    };
};

export default {
    getUnsplashImage,
    getRandomUnsplashImage,
    getProviderUnsplashImage,
    getServiceUnsplashImage,
    getHeroUnsplashImage,
    getCategoryWithImage,
    getCategoryIcon,
    getMultipleUnsplashImages,
    getImageWithUnsplashFallback
};
