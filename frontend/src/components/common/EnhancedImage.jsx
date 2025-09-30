import React, { useState, useEffect } from 'react';
import { getImageWithFallback, getCategoryIcon } from '../../utils/imageUtils';

/**
 * Enhanced Image Component with fallback handling and loading states
 * @param {Object} props - Component props
 * @param {string} props.src - Primary image source
 * @param {string} props.alt - Alt text for the image
 * @param {string} props.category - Category for fallback image generation
 * @param {string} props.className - CSS classes for the image
 * @param {number} props.width - Image width
 * @param {number} props.height - Image height
 * @param {boolean} props.showLoading - Whether to show loading state
 * @param {string} props.fallbackText - Custom fallback text
 * @param {Function} props.onLoad - Callback when image loads
 * @param {Function} props.onError - Callback when image fails to load
 * @returns {JSX.Element} Enhanced image component
 */
const EnhancedImage = ({
  src,
  alt = '',
  category = 'default',
  className = '',
  width = 400,
  height = 300,
  showLoading = true,
  fallbackText = '',
  onLoad,
  onError,
  ...props
}) => {
  const [imageState, setImageState] = useState('loading');
  const [currentSrc, setCurrentSrc] = useState(src);
  
  const imageData = getImageWithFallback(src, category, width, height);

  useEffect(() => {
    if (src !== currentSrc) {
      setImageState('loading');
      setCurrentSrc(src);
    }
  }, [src, currentSrc]);

  const handleLoad = (e) => {
    setImageState('loaded');
    if (onLoad) onLoad(e);
  };

  const handleError = (e) => {
    setImageState('error');
    if (onError) onError(e);
    // Try fallback image
    if (e.target.src !== imageData.fallback) {
      e.target.src = imageData.fallback;
    }
  };

  const LoadingPlaceholder = () => (
    <div 
      className={`image-placeholder ${className}`}
      style={{ width: width, height: height }}
    >
      <div className="flex flex-col items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mb-2"></div>
        <span className="text-xs">Loading...</span>
      </div>
    </div>
  );

  const ErrorPlaceholder = () => (
    <div 
      className={`image-placeholder ${className}`}
      style={{ width: width, height: height }}
    >
      <div className="flex flex-col items-center justify-center h-full text-center p-4">
        <span className="text-2xl mb-2">{getCategoryIcon(category)}</span>
        <span className="text-xs font-medium">
          {fallbackText || category.toUpperCase()}
        </span>
      </div>
    </div>
  );

  if (showLoading && imageState === 'loading') {
    return <LoadingPlaceholder />;
  }

  return (
    <img
      src={imageData.src}
      alt={alt}
      className={`transition-opacity duration-300 ${className} ${
        imageState === 'loaded' ? 'opacity-100' : 'opacity-0'
      }`}
      onLoad={handleLoad}
      onError={handleError}
      {...props}
    />
  );
};

/**
 * Card Image Component - Specialized for provider cards
 */
export const CardImage = ({ 
  provider, 
  className = "card-image", 
  showOverlay = true,
  children 
}) => {
  const getProviderImageUrl = () => {
    if (provider?.profile_picture) return provider.profile_picture;
    
    const specificType = provider?.cuisine_type?.[0] || 
                        provider?.specializations?.[0] || 
                        provider?.event_categories?.[0] || 
                        provider?.facilities?.[0] || 
                        '';
    
    return getImageWithFallback(
      provider?.profile_picture, 
      provider?.role?.replace('_provider', '') || 'business'
    ).src;
  };

  return (
    <div className="relative overflow-hidden">
      <EnhancedImage
        src={getProviderImageUrl()}
        alt={provider?.name || 'Provider'}
        category={provider?.role?.replace('_provider', '') || 'business'}
        className={className}
        width={400}
        height={300}
      />
      
      {showOverlay && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
      )}
      
      {children}
    </div>
  );
};

/**
 * Hero Image Component - For dashboard and page headers
 */
export const HeroImage = ({ 
  type, 
  className = "absolute inset-0 bg-cover bg-center", 
  overlay = true,
  children 
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  
  return (
    <div className="relative overflow-hidden">
      <div 
        className={className}
        style={{
          backgroundImage: `url(${getImageWithFallback('', type, 1920, 1080).src})`
        }}
        onLoad={() => setImageLoaded(true)}
      >
        {overlay && (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
          </>
        )}
      </div>
      
      {children}
    </div>
  );
};

/**
 * Avatar Image Component - For user profiles
 */
export const AvatarImage = ({ 
  src, 
  name = '', 
  size = 'md',
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-base',
    xl: 'w-24 h-24 text-xl'
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className={`${sizeClasses[size]} rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-semibold ${className}`}>
      {src ? (
        <EnhancedImage
          src={src}
          alt={name}
          category="profile"
          className="w-full h-full object-cover"
          showLoading={false}
        />
      ) : (
        <span>{getInitials(name) || '?'}</span>
      )}
    </div>
  );
};

/**
 * Gallery Image Component - For image galleries
 */
export const GalleryImage = ({ 
  src, 
  alt, 
  category,
  onClick,
  className = "cursor-pointer hover:scale-105 transition-transform duration-300"
}) => {
  return (
    <div className="relative overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-shadow">
      <EnhancedImage
        src={src}
        alt={alt}
        category={category}
        className={`w-full h-48 object-cover ${className}`}
        onClick={onClick}
      />
    </div>
  );
};

export default EnhancedImage;