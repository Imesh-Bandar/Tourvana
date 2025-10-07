import React, { useState, useRef } from 'react';
import { PhotoIcon, XMarkIcon } from '@heroicons/react/24/outline';

/**
 * Enhanced Image Upload Component
 * Supports drag and drop, preview, and validation
 */
const ImageUpload = ({
  label = 'Upload Image',
  currentImage = null,
  onImageSelect,
  maxSize = 5, // MB
  accept = 'image/jpeg,image/jpg,image/png,image/gif,image/webp',
  required = false,
  helperText = 'Recommended: Square image, at least 400x400px',
  shape = 'square' // 'square' or 'circle'
}) => {
  const [preview, setPreview] = useState(currentImage);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const validateImage = (file) => {
    // Check file type
    const allowedTypes = accept.split(',').map(t => t.trim());
    if (!allowedTypes.includes(file.type)) {
      return `Invalid file type. Allowed: ${accept.replace(/image\//g, '').toUpperCase()}`;
    }

    // Check file size
    if (file.size > maxSize * 1024 * 1024) {
      return `File too large. Maximum size: ${maxSize}MB`;
    }

    return null;
  };

  const handleFileSelect = (file) => {
    if (!file) return;

    const validationError = validateImage(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);

    // Call parent handler
    if (onImageSelect) {
      onImageSelect(file);
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    handleFileSelect(file);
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
    setPreview(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onImageSelect) {
      onImageSelect(null);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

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
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                <PhotoIcon className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          ) : (
            <div className={`
              w-full h-full border-2 border-dashed flex flex-col items-center justify-center
              ${shape === 'circle' ? 'rounded-full' : 'rounded-xl'}
              ${isDragging ? 'border-orange-500 bg-orange-50' : 'border-gray-300 bg-gray-50 hover:border-orange-400 hover:bg-orange-50'}
            `}>
              <PhotoIcon className={`w-10 h-10 mb-1 ${isDragging ? 'text-orange-500' : 'text-gray-400'}`} />
              <span className="text-xs text-gray-500 text-center px-2">
                {isDragging ? 'Drop here' : 'Upload'}
              </span>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={handleInputChange}
            className="hidden"
            required={required && !preview}
          />
        </div>

        {/* Info and Actions */}
        <div className="flex-1">
          <div className="space-y-2">
            <div className="text-sm text-gray-700">
              <p className="font-medium">Click or drag to upload</p>
              <p className="text-xs text-gray-500 mt-1">{helperText}</p>
              <p className="text-xs text-gray-400 mt-1">
                Max size: {maxSize}MB • Formats: JPG, PNG, GIF, WebP
              </p>
            </div>

            {preview && (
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

      {/* Error Message */}
      {error && (
        <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
};

export default ImageUpload;
