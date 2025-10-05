/**
 * Image Upload Utilities
 * Provides common functionality for image uploads across dashboards
 */

import { API_BASE_URL } from '../services/api.js';
import { getAuthToken } from './authUtils.js';

/**
 * Upload a single image file
 * @param {File} file - The image file to upload
 * @param {string} type - The type of upload (service, gallery, etc.)
 * @returns {Promise<Object>} - Upload response with image URL
 */
export const uploadSingleImage = async (file, type = 'service') => {
  try {
    const formData = new FormData();
    formData.append('service_image', file);

    const response = await fetch(`${API_BASE_URL}/upload/image`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: formData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Upload failed');
    }

    return data;
  } catch (error) {
    console.error('Image upload error:', error);
    throw error;
  }
};

/**
 * Upload multiple image files
 * @param {FileList|Array} files - The image files to upload
 * @param {string} type - The type of upload (service, gallery, etc.)
 * @returns {Promise<Object>} - Upload response with image URLs
 */
export const uploadMultipleImages = async (files, type = 'service') => {
  try {
    const formData = new FormData();
    
    // Convert FileList to Array if needed
    const fileArray = Array.from(files);
    
    fileArray.forEach((file, index) => {
      formData.append('service_images', file);
    });

    const response = await fetch(`${API_BASE_URL}/upload/images`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: formData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Upload failed');
    }

    return data;
  } catch (error) {
    console.error('Multiple images upload error:', error);
    throw error;
  }
};

/**
 * Validate image file before upload
 * @param {File} file - The file to validate
 * @param {Object} options - Validation options
 * @returns {Object} - Validation result
 */
export const validateImageFile = (file, options = {}) => {
  const {
    maxSize = 5, // MB
    allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
    minWidth = 0,
    minHeight = 0
  } = options;

  const errors = [];

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    errors.push(`Invalid file type. Allowed: ${allowedTypes.map(t => t.replace('image/', '')).join(', ').toUpperCase()}`);
  }

  // Check file size
  if (file.size > maxSize * 1024 * 1024) {
    errors.push(`File too large. Maximum size: ${maxSize}MB`);
  }

  // Check if file is empty
  if (file.size === 0) {
    errors.push('File is empty or corrupted');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Create image preview URL
 * @param {File} file - The image file
 * @returns {Promise<string>} - Preview URL
 */
export const createImagePreview = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file provided'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = (e) => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

/**
 * Format file size for display
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Get image dimensions
 * @param {File} file - The image file
 * @returns {Promise<Object>} - Image dimensions
 */
export const getImageDimensions = (file) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight
      });
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    
    img.src = url;
  });
};

export default {
  uploadSingleImage,
  uploadMultipleImages,
  validateImageFile,
  createImagePreview,
  formatFileSize,
  getImageDimensions
};