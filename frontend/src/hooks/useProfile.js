/**
 * useProfile Hook - Profile Management
 * 
 * This hook handles all profile-related operations including:
 * - Profile data fetching
 * - Profile updates with file uploads
 * - Image uploads
 * - Role-specific profile management
 * 
 * HOW TO ADD NEW PROFILE FUNCTIONS:
 * 1. Add the function inside the hook
 * 2. Use try-catch for error handling
 * 3. Set loading states appropriately
 * 4. Handle file uploads if needed
 * 5. Return the function in the return object
 * 6. Update JSDoc comments
 */

import { useState, useCallback, useEffect } from 'react';
import { profileAPI } from '../services/api';

/**
 * Custom hook for profile management
 * @returns {Object} Profile state and functions
 */
export const useProfile = () => {
  // State management for profile functionality
  const [profile, setProfile] = useState(null); // Current user profile data
  const [loading, setLoading] = useState(false); // Loading state for profile operations
  const [error, setError] = useState(null); // Error state for profile operations
  const [uploadProgress, setUploadProgress] = useState(0); // Upload progress for file uploads
  const [isUploading, setIsUploading] = useState(false); // Upload state

  /**
   * Clear any existing errors
   * Used before starting new operations
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Get current user profile
   * Fetches complete profile data including role-specific information
   * @returns {Promise<Object>} Profile data
   */
  const getProfile = useCallback(async () => {
    try {
      // Clear any previous errors
      clearError();
      // Set loading state to true
      setLoading(true);
      
      // Call the profile API
      const response = await profileAPI.getProfile();
      
      if (response.success) {
        // Update profile state with fetched data
        setProfile(response.data);
        return response.data;
      } else {
        // Handle API error response
        throw new Error(response.message || 'Failed to get profile');
      }
    } catch (err) {
      // Set error state
      setError(err.message);
      return null;
    } finally {
      // Always set loading to false when done
      setLoading(false);
    }
  }, [clearError]);

  /**
   * Update profile with optional file uploads
   * Handles both basic profile data and file uploads (profile picture, documents)
   * @param {Object} profileData - Profile data to update
   * @param {File} profilePicture - Profile picture file (optional)
   * @param {FileList} verificationDocuments - Verification documents (optional)
   * @returns {Promise<boolean>} Success status
   */
  const updateProfile = useCallback(async (profileData, profilePicture = null, verificationDocuments = null) => {
    try {
      clearError();
      setLoading(true);
      setIsUploading(true);
      setUploadProgress(0);
      
      // Create FormData for file uploads
      const formData = new FormData();
      
      // Add basic profile data
      Object.keys(profileData).forEach(key => {
        if (profileData[key] !== undefined && profileData[key] !== null) {
          // Handle arrays and objects by converting to JSON
          if (typeof profileData[key] === 'object' && !Array.isArray(profileData[key])) {
            formData.append(key, JSON.stringify(profileData[key]));
          } else if (Array.isArray(profileData[key])) {
            formData.append(key, JSON.stringify(profileData[key]));
          } else {
            formData.append(key, profileData[key]);
          }
        }
      });
      
      // Add profile picture if provided
      if (profilePicture && profilePicture instanceof File) {
        formData.append('profile_picture', profilePicture);
        // Simulate upload progress for profile picture
        setUploadProgress(30);
      }
      
      // Add verification documents if provided
      if (verificationDocuments && verificationDocuments.length > 0) {
        Array.from(verificationDocuments).forEach(doc => {
          formData.append('verification_documents', doc);
        });
        // Simulate upload progress for documents
        setUploadProgress(60);
      }
      
      // Simulate final upload progress
      setUploadProgress(90);
      
      // Call the update profile API
      const response = await profileAPI.updateProfile(formData);
      
      if (response.success) {
        // Update local profile state with new data
        setProfile(response.data);
        // Complete upload progress
        setUploadProgress(100);
        
        // Reset upload progress after a short delay
        setTimeout(() => {
          setUploadProgress(0);
        }, 1000);
        
        return true;
      } else {
        throw new Error(response.message || 'Profile update failed');
      }
    } catch (err) {
      setError(err.message);
      setUploadProgress(0);
      return false;
    } finally {
      setLoading(false);
      setIsUploading(false);
    }
  }, [clearError]);

  /**
   * Upload profile picture only
   * Specialized function for profile picture uploads
   * @param {File} file - Image file to upload
   * @returns {Promise<string>} Image URL on success
   */
  const uploadProfilePicture = useCallback(async (file) => {
    try {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        throw new Error('Please select a valid image file');
      }
      
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Image size must be less than 5MB');
      }
      
      clearError();
      setLoading(true);
      setIsUploading(true);
      setUploadProgress(0);
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 100);
      
      // Call the upload profile picture API
      const response = await profileAPI.uploadProfilePicture(file);
      
      // Clear progress interval
      clearInterval(progressInterval);
      
      if (response.success) {
        // Update profile state with new image URL
        if (profile) {
          setProfile(prev => ({
            ...prev,
            profile_picture: response.data.profile_picture
          }));
        }
        
        // Complete upload progress
        setUploadProgress(100);
        
        // Reset upload progress after delay
        setTimeout(() => {
          setUploadProgress(0);
        }, 1000);
        
        return response.data.profile_picture;
      } else {
        throw new Error(response.message || 'Image upload failed');
      }
    } catch (err) {
      setError(err.message);
      setUploadProgress(0);
      return null;
    } finally {
      setLoading(false);
      setIsUploading(false);
    }
  }, [profile, clearError]);

  /**
   * Validate profile data based on user role
   * @param {Object} profileData - Profile data to validate
   * @param {string} userRole - User role for validation
   * @returns {Object} Validation result with errors
   */
  const validateProfile = useCallback((profileData, userRole) => {
    const errors = {};
    
    // Common validations
    if (!profileData.name || profileData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters long';
    }
    
    if (profileData.contact_number && !/^\+?[\d\s-()]+$/.test(profileData.contact_number)) {
      errors.contact_number = 'Please enter a valid phone number';
    }
    
    // Role-specific validations
    switch (userRole) {
      case 'tour_guide':
        if (profileData.roleData?.hourly_rate && profileData.roleData.hourly_rate < 0) {
          errors.hourly_rate = 'Hourly rate must be a positive number';
        }
        if (profileData.roleData?.bio && profileData.roleData.bio.length < 10) {
          errors.bio = 'Bio must be at least 10 characters long';
        }
        break;
        
      case 'food_provider':
        if (profileData.roleData?.business_name && profileData.roleData.business_name.trim().length < 2) {
          errors.business_name = 'Business name must be at least 2 characters long';
        }
        break;
        
      case 'event_manager':
        if (profileData.roleData?.organization_name && profileData.roleData.organization_name.trim().length < 2) {
          errors.organization_name = 'Organization name must be at least 2 characters long';
        }
        break;
        
      case 'hotel_manager':
        if (profileData.roleData?.hotel_name && profileData.roleData.hotel_name.trim().length < 2) {
          errors.hotel_name = 'Hotel name must be at least 2 characters long';
        }
        break;
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }, []);

  /**
   * Reset profile state
   * Used when logging out or switching users
   */
  const resetProfile = useCallback(() => {
    setProfile(null);
    setError(null);
    setUploadProgress(0);
    setIsUploading(false);
  }, []);

  /**
   * Auto-fetch profile on hook initialization
   * Only runs if there's a token in localStorage
   */
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !profile) {
      getProfile();
    }
  }, [getProfile, profile]);

  // Return all the state and functions for use in components
  return {
    // State
    profile,           // Current profile data
    loading,           // Loading state
    error,             // Error state
    uploadProgress,    // Upload progress (0-100)
    isUploading,       // Upload state boolean
    
    // Functions
    getProfile,            // Get profile data
    updateProfile,         // Update profile with files
    uploadProfilePicture,  // Upload profile picture only
    validateProfile,       // Validate profile data
    resetProfile,          // Reset profile state
    clearError,            // Clear error function
  };
};

/**
 * HOW TO USE THIS HOOK IN A COMPONENT:
 * 
 * import { useProfile } from '../hooks/useProfile';
 * 
 * function ProfileComponent() {
 *   const { 
 *     profile, 
 *     loading, 
 *     error, 
 *     updateProfile, 
 *     uploadProgress,
 *     isUploading 
 *   } = useProfile();
 *   
 *   const handleUpdateProfile = async (formData) => {
 *     const success = await updateProfile(formData);
 *     if (success) {
 *       alert('Profile updated successfully!');
 *     }
 *   };
 *   
 *   const handleImageUpload = async (file) => {
 *     const imageUrl = await uploadProfilePicture(file);
 *     if (imageUrl) {
 *       console.log('New image URL:', imageUrl);
 *     }
 *   };
 *   
 *   if (loading) return <div>Loading...</div>;
 *   if (error) return <div className="error">{error}</div>;
 *   
 *   return (
 *     <div>
 *       {profile && (
 *         <div>
 *           <h1>{profile.name}</h1>
 *           <img src={profile.profile_picture} alt="Profile" />
 *           {isUploading && (
 *             <div className="progress-bar">
 *               <div style={{width: `${uploadProgress}%`}} />
 *             </div>
 *           )}
 *         </div>
 *       )}
 *     </div>
 *   );
 * }
 * 
 * HOW TO ADD A NEW FUNCTION (e.g., deleteProfilePicture):
 * 
 * 1. Add the function inside useProfile:
 *    const deleteProfilePicture = useCallback(async () => {
 *      try {
 *        clearError();
 *        setLoading(true);
 *        // Call API to delete profile picture
 *        const response = await profileAPI.deleteProfilePicture();
 *        if (response.success) {
 *          // Update local state
 *          setProfile(prev => ({
 *            ...prev,
 *            profile_picture: null
 *          }));
 *          return true;
 *        } else {
 *          throw new Error(response.message);
 *        }
 *      } catch (err) {
 *        setError(err.message);
 *        return false;
 *      } finally {
 *        setLoading(false);
 *      }
 *    }, [clearError]);
 * 
 * 2. Add it to the return object:
 *    return {
 *      // ... existing returns
 *      deleteProfilePicture,  // Add new function here
 *    };
 * 
 * 3. Use it in components:
 *    const { deleteProfilePicture } = useProfile();
 *    const handleDeleteImage = async () => {
 *      const success = await deleteProfilePicture();
 *      if (success) {
 *        alert('Profile picture deleted!');
 *      }
 *    };
 */

export default useProfile;