import React, { useState, useRef, useEffect } from 'react';
import { PhotoIcon, XMarkIcon, CloudArrowUpIcon } from '@heroicons/react/24/outline';
import { uploadSingleImage, validateImageFile, createImagePreview } from '../../utils/imageUploadUtils.js';

/**
 * Enhanced Image Upload Field Component
 * Integrates with form data and handles upload automatically
 */
const ImageUploadField = ({
  label = 'Upload Image',
  name = 'image_url',
  value = '',
  onChange,
  onUpload,
  required = false,
  helperText = 'Recommended: Square image, at least 400x400px',
  maxSize = 5, // MB
  accept = 'image/jpeg,image/jpg,image/png,image/gif,image/webp',
  shape = 'square', // 'square' or 'circle'
  uploadOnSelect = true, // Whether to upload immediately when file is selected
  showUrlInput = true, // Whether to show URL input field
  className = ''
}) => {
  const [preview, setPreview] = useState(value);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  // Update preview when value changes
  useEffect(() => {
    setPreview(value);
  }, [value]);

  const handleFileSelect = async (file) => {
    if (!file) return;

    // Validate file
    const validation = validateImageFile(file, { maxSize, allowedTypes: accept.split(',') });
    if (!validation.isValid) {
      setError(validation.errors[0]);
      return;
    }

    setError('');

    try {
      // Create preview
      const previewUrl = await createImagePreview(file);
      setPreview(previewUrl);

      if (uploadOnSelect) {
        // Upload file immediately
        setIsUploading(true);
        setUploadProgress(0);

        // Simulate progress for better UX
        const progressInterval = setInterval(() => {
          setUploadProgress(prev => Math.min(prev + 10, 90));
        }, 100);

        try {
          const uploadResult = await uploadSingleImage(file);
          
          clearInterval(progressInterval);
          setUploadProgress(100);

          if (uploadResult.success) {
            const imageUrl = uploadResult.data.imageUrl;
            setPreview(imageUrl);
            
            // Update form data
            if (onChange) {
              onChange({
                target: {
                  name,
                  value: imageUrl
                }
              });
            }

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
          setPreview(value); // Revert to original value
        } finally {
          setIsUploading(false);
          setUploadProgress(0);
        }
      } else {
        // Just update preview, don't upload
        if (onChange) {
          onChange({
            target: {
              name,
              value: file // Pass the file object for manual upload later
            }
          });
        }
      }
    } catch (previewError) {
      setError('Failed to create image preview');
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    handleFileSelect(file);
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setPreview(url);
    if (onChange) {
      onChange({
        target: {
          name,
          value: url
        }
      });
    }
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

    const file = e.dataTransfer.files?.[0];
    handleFileSelect(file);
  };

  const handleRemove = () => {
    setPreview('');
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onChange) {
      onChange({
        target: {
          name,
          value: ''
        }
      });
    }
  };

  const handleClick = () => {
    if (!isUploading) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className="space-y-4">
        {/* Upload Area */}
        <div className="flex items-start gap-4">
          {/* Preview / Upload Area */}
          <div
            onClick={handleClick}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              relative cursor-pointer transition-all duration-300
              ${shape === 'circle' ? 'rounded-full' : 'rounded-xl'}
              ${isDragging ? 'scale-105' : 'hover:scale-102'}
              ${error ? 'ring-2 ring-red-500' : isDragging ? 'ring-2 ring-orange-500' : 'hover:ring-2 hover:ring-orange-400'}
              ${isUploading ? 'cursor-not-allowed opacity-75' : ''}
            `}
            style={{ 
              width: shape === 'circle' ? '120px' : '120px', 
              height: shape === 'circle' ? '120px' : '120px' 
            }}
          >
            {preview ? (
              <div className={`relative w-full h-full ${shape === 'circle' ? 'rounded-full' : 'rounded-xl'} overflow-hidden group`}>
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                {isUploading ? (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <div className="text-center">
                      <CloudArrowUpIcon className="w-8 h-8 text-white animate-bounce mx-auto mb-1" />
                      <div className="text-xs text-white">{uploadProgress}%</div>
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                    <PhotoIcon className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                )}
              </div>
            ) : (
              <div className={`
                w-full h-full border-2 border-dashed flex flex-col items-center justify-center
                ${shape === 'circle' ? 'rounded-full' : 'rounded-xl'}
                ${isDragging ? 'border-orange-500 bg-orange-50' : 'border-gray-300 bg-gray-50 hover:border-orange-400 hover:bg-orange-50'}
                ${isUploading ? 'border-blue-500 bg-blue-50' : ''}
              `}>
                {isUploading ? (
                  <div className="text-center">
                    <CloudArrowUpIcon className="w-10 h-10 text-blue-500 animate-bounce mx-auto mb-1" />
                    <span className="text-xs text-blue-600">{uploadProgress}%</span>
                  </div>
                ) : (
                  <>
                    <PhotoIcon className={`w-10 h-10 mb-1 ${isDragging ? 'text-orange-500' : 'text-gray-400'}`} />
                    <span className="text-xs text-gray-500 text-center px-2">
                      {isDragging ? 'Drop here' : 'Upload'}
                    </span>
                  </>
                )}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept={accept}
              onChange={handleInputChange}
              className="hidden"
              required={required && !preview}
              disabled={isUploading}
            />
          </div>

          {/* Info and Actions */}
          <div className="flex-1">
            <div className="space-y-2">
              <div className="text-sm text-gray-700">
                <p className="font-medium">
                  {isUploading ? 'Uploading...' : 'Click or drag to upload'}
                </p>
                <p className="text-xs text-gray-500 mt-1">{helperText}</p>
                <p className="text-xs text-gray-400 mt-1">
                  Max size: {maxSize}MB • Formats: JPG, PNG, GIF, WebP
                </p>
              </div>

              {preview && !isUploading && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove();
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                >
                  <XMarkIcon className="w-4 h-4" />
                  Remove Image
                </button>
              )}
            </div>
          </div>
        </div>

        {/* URL Input Field */}
        {showUrlInput && (
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Or enter image URL:
            </label>
            <input
              type="url"
              name={name}
              value={value}
              onChange={handleUrlChange}
              placeholder="https://example.com/image.jpg"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              disabled={isUploading}
            />
          </div>
        )}

        {/* Progress Bar */}
        {isUploading && (
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-orange-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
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
      </div>
    </div>
  );
};

export default ImageUploadField;