/**
 * Image Upload Utility
 * Handles image upload functionality for the application
 */

import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8085';

/**
 * Upload a single image
 * @param {File} file - The image file to upload
 * @returns {Promise<Object>} - Response with image URL
 */
export const uploadImage = async (file) => {
  try {
    const formData = new FormData();
    formData.append('service_image', file);

    const token = localStorage.getItem('token');
    const response = await axios.post(
      `${API_URL}/api/v1/upload/image`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // Normalize the response to always have data.url
    if (response.data.success) {
      response.data.data.url = response.data.data.imageUrl || response.data.data.url;
    }

    return response.data;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};

/**
 * Upload multiple images
 * @param {FileList|File[]} files - Array of image files to upload
 * @returns {Promise<Object>} - Response with image URLs
 */
export const uploadMultipleImages = async (files) => {
  try {
    const formData = new FormData();
    
    // Convert FileList to Array if necessary
    const fileArray = Array.from(files);
    
    fileArray.forEach(file => {
      formData.append('service_images', file);
    });

    const token = localStorage.getItem('token');
    const response = await axios.post(
      `${API_URL}/api/v1/upload/images`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // Normalize the response to have urls array
    if (response.data.success && response.data.data.images) {
      response.data.data.urls = response.data.data.images.map(img => img.imageUrl || img.url);
    }

    return response.data;
  } catch (error) {
    console.error('Error uploading images:', error);
    throw error;
  }
};

/**
 * Validate image file
 * @param {File} file - File to validate
 * @returns {Object} - Validation result
 */
export const validateImageFile = (file) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.',
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File too large. Maximum size is 5MB.',
    };
  }

  return { valid: true };
};

/**
 * Convert file to base64 for preview
 * @param {File} file - File to convert
 * @returns {Promise<string>} - Base64 string
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Generate preview URL for file
 * @param {File} file - File to preview
 * @returns {string} - Preview URL
 */
export const createImagePreview = (file) => {
  return URL.createObjectURL(file);
};

/**
 * Clean up preview URLs
 * @param {string|string[]} urls - URLs to revoke
 */
export const revokeImagePreview = (urls) => {
  if (Array.isArray(urls)) {
    urls.forEach(url => URL.revokeObjectURL(url));
  } else {
    URL.revokeObjectURL(urls);
  }
};

export default {
  uploadImage,
  uploadMultipleImages,
  validateImageFile,
  fileToBase64,
  createImagePreview,
  revokeImagePreview,
};