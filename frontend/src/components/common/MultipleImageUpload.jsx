import React, { useState, useRef } from 'react';
import { PhotoIcon, XMarkIcon, PlusIcon, CloudArrowUpIcon } from '@heroicons/react/24/outline';
import { uploadMultipleImages, validateImageFile, createImagePreview } from '../../utils/imageUploadUtils.js';

/**
 * Multiple Image Upload Component
 * Allows uploading and managing multiple images
 */
const MultipleImageUpload = ({
  label = 'Upload Images',
  name = 'images',
  value = [],
  onChange,
  onUpload,
  maxImages = 10,
  maxSize = 5, // MB
  accept = 'image/jpeg,image/jpg,image/png,image/gif,image/webp',
  helperText = 'Upload multiple images to showcase your listing',
  uploadOnSelect = true,
  showUrlInput = true,
  required = false,
  className = ''
}) => {
  const [images, setImages] = useState(value || []);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [newImageUrl, setNewImageUrl] = useState('');
  const fileInputRef = useRef(null);

  // Update images when value changes
  React.useEffect(() => {
    setImages(value || []);
  }, [value]);

  const updateFormData = (newImages) => {
    setImages(newImages);
    if (onChange) {
      onChange({
        target: {
          name,
          value: newImages
        }
      });
    }
  };

  const handleFilesSelect = async (files) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    
    // Check if adding these files would exceed the limit
    if (images.length + fileArray.length > maxImages) {
      setError(`Maximum ${maxImages} images allowed. You can add ${maxImages - images.length} more.`);
      return;
    }

    // Validate all files
    const validationErrors = [];
    fileArray.forEach((file, index) => {
      const validation = validateImageFile(file, { maxSize, allowedTypes: accept.split(',') });
      if (!validation.isValid) {
        validationErrors.push(`File ${index + 1}: ${validation.errors[0]}`);
      }
    });

    if (validationErrors.length > 0) {
      setError(validationErrors[0]);
      return;
    }

    setError('');

    try {
      if (uploadOnSelect) {
        // Upload files immediately
        setIsUploading(true);
        setUploadProgress(0);

        // Simulate progress
        const progressInterval = setInterval(() => {
          setUploadProgress(prev => Math.min(prev + 10, 90));
        }, 200);

        try {
          const uploadResult = await uploadMultipleImages(fileArray);
          
          clearInterval(progressInterval);
          setUploadProgress(100);

          if (uploadResult.success) {
            const newImageUrls = uploadResult.data.images.map(img => img.imageUrl);
            const updatedImages = [...images, ...newImageUrls];
            updateFormData(updatedImages);

            // Call onUpload callback if provided
            if (onUpload) {
              onUpload(uploadResult.data);
            }
          } else {
            throw new Error(uploadResult.message || 'Upload failed');
          }
        } catch (uploadError) {
          clearInterval(progressInterval);
          setError(uploadError.message || 'Upload failed');
        } finally {
          setIsUploading(false);
          setUploadProgress(0);
        }
      } else {
        // Just create previews, don't upload
        const previews = await Promise.all(
          fileArray.map(file => createImagePreview(file))
        );
        const updatedImages = [...images, ...previews];
        updateFormData(updatedImages);
      }
    } catch (previewError) {
      setError('Failed to process images');
    }
  };

  const handleInputChange = (e) => {
    const files = e.target.files;
    handleFilesSelect(files);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    handleFilesSelect(files);
  };

  const removeImage = (index) => {
    const updatedImages = images.filter((_, i) => i !== index);
    updateFormData(updatedImages);
  };

  const addImageUrl = () => {
    if (newImageUrl.trim() && !images.includes(newImageUrl.trim())) {
      if (images.length >= maxImages) {
        setError(`Maximum ${maxImages} images allowed`);
        return;
      }
      
      const updatedImages = [...images, newImageUrl.trim()];
      updateFormData(updatedImages);
      setNewImageUrl('');
      setError('');
    }
  };

  const handleClick = () => {
    if (!isUploading && images.length < maxImages) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label} {required && <span className="text-red-500">*</span>}
          <span className="text-xs text-gray-500 ml-2">({images.length}/{maxImages})</span>
        </label>
      )}

      <div className="space-y-4">
        {/* Upload Area */}
        <div
          onClick={handleClick}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 cursor-pointer
            ${isDragging ? 'border-orange-500 bg-orange-50 scale-105' : 
              error ? 'border-red-300 bg-red-50' : 
              'border-gray-300 bg-gray-50 hover:border-orange-400 hover:bg-orange-50'}
            ${isUploading || images.length >= maxImages ? 'cursor-not-allowed opacity-75' : ''}
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            multiple
            onChange={handleInputChange}
            className="hidden"
            disabled={isUploading || images.length >= maxImages}
          />

          {isUploading ? (
            <div className="space-y-3">
              <CloudArrowUpIcon className="w-12 h-12 text-blue-500 animate-bounce mx-auto" />
              <div>
                <p className="text-base font-medium text-blue-700">Uploading images...</p>
                <p className="text-sm text-blue-600">{uploadProgress}%</p>
              </div>
            </div>
          ) : images.length >= maxImages ? (
            <div className="space-y-3">
              <PhotoIcon className="w-12 h-12 text-gray-400 mx-auto" />
              <div>
                <p className="text-base font-medium text-gray-700">Maximum images reached</p>
                <p className="text-sm text-gray-500">Remove some images to add more</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className={`mx-auto h-12 w-12 rounded-full flex items-center justify-center ${
                isDragging ? 'bg-orange-100' : 'bg-gray-100'
              }`}>
                <PlusIcon className={`h-6 w-6 ${isDragging ? 'text-orange-500' : 'text-gray-400'}`} />
              </div>
              <div>
                <p className="text-base font-medium text-gray-700">
                  {isDragging ? 'Drop images here' : 'Click or drag to upload images'}
                </p>
                <p className="text-sm text-gray-500 mt-1">{helperText}</p>
                <p className="text-xs text-gray-400 mt-1">
                  Max {maxImages} images • {maxSize}MB each • JPG, PNG, GIF, WebP
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        {isUploading && (
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-orange-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        )}

        {/* URL Input */}
        {showUrlInput && (
          <div className="flex gap-2">
            <input
              type="url"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="Or enter image URL"
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              disabled={isUploading || images.length >= maxImages}
            />
            <button
              type="button"
              onClick={addImageUrl}
              disabled={!newImageUrl.trim() || isUploading || images.length >= maxImages}
              className="px-4 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        )}

        {/* Image Grid */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <div key={index} className="relative group">
                <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                  <img
                    src={image}
                    alt={`Upload ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xMDAgMTAwTDEwMCAxMDBaIiBzdHJva2U9IiM5Q0EzQUYiIHN0cm9rZS13aWR0aD0iMiIvPgo8L3N2Zz4K';
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MultipleImageUpload;