import React, { useState } from 'react';

const FileUpload = ({ 
  label, 
  accept = "image/*,application/pdf", 
  multiple = false, 
  maxFiles = 5,
  maxSize = 10, // in MB
  onChange,
  helperText = "",
  required = false 
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState([]);

  const validateFile = (file) => {
    const errors = [];
    
    // Check file size
    if (file.size > maxSize * 1024 * 1024) {
      errors.push(`${file.name} is too large. Maximum size: ${maxSize}MB`);
    }
    
    // Check file type
    const allowedTypes = accept.split(',').map(type => type.trim());
    const isValidType = allowedTypes.some(type => {
      if (type === 'image/*') return file.type.startsWith('image/');
      if (type === 'application/pdf') return file.type === 'application/pdf';
      if (type === '.pdf') return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      return file.type === type;
    });
    
    if (!isValidType) {
      errors.push(`${file.name} has an invalid file type. Allowed: ${accept.replace('application/pdf', 'PDF')}`);
    }
    
    // Additional validation for PDF files
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      if (file.size === 0) {
        errors.push(`${file.name} appears to be empty or corrupted`);
      }
    }
    
    return errors;
  };

  const handleFiles = (fileList) => {
    const newFiles = Array.from(fileList);
    const allErrors = [];
    
    // Check max files limit
    if (multiple && files.length + newFiles.length > maxFiles) {
      allErrors.push(`Maximum ${maxFiles} files allowed`);
      setErrors(allErrors);
      return;
    }
    
    if (!multiple && newFiles.length > 1) {
      allErrors.push('Only one file allowed');
      setErrors(allErrors);
      return;
    }
    
    // Validate each file
    newFiles.forEach(file => {
      const fileErrors = validateFile(file);
      allErrors.push(...fileErrors);
    });
    
    if (allErrors.length > 0) {
      setErrors(allErrors);
      return;
    }
    
    // Clear errors and update files
    setErrors([]);
    const updatedFiles = multiple ? [...files, ...newFiles] : newFiles;
    setFiles(updatedFiles);
    
    if (onChange) {
      onChange(multiple ? updatedFiles : updatedFiles[0]);
    }
  };

  const removeFile = (index) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    
    if (onChange) {
      onChange(multiple ? updatedFiles : null);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType) => {
    if (fileType.startsWith('image/')) {
      return (
        <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    } else if (fileType === 'application/pdf') {
      return (
        <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      );
    }
    return (
      <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    );
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
          dragActive 
            ? 'border-orange-500 bg-orange-50 scale-105' 
            : errors.length > 0
            ? 'border-red-300 bg-red-50'
            : 'border-gray-300 hover:border-orange-400 hover:bg-orange-50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className="space-y-3">
          <div className={`mx-auto h-16 w-16 rounded-full flex items-center justify-center ${
            dragActive ? 'bg-orange-100' : 'bg-gray-100'
          }`}>
            <svg className={`h-8 w-8 ${dragActive ? 'text-orange-500' : 'text-gray-400'}`} stroke="currentColor" fill="none" viewBox="0 0 48 48">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <p className="text-base font-medium text-gray-700 mb-1">
              {dragActive ? 'Drop files here' : 'Upload your documents'}
            </p>
            <p className="text-sm text-gray-600 mb-2">
              <span className="font-medium text-orange-600 hover:text-orange-500 cursor-pointer">Click to browse</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500">
              {accept.includes('image') && accept.includes('pdf') ? '📄 PDF files and 🖼️ Images' : 
               accept.includes('image') ? '🖼️ Image files only' : 
               accept.includes('pdf') ? '📄 PDF files only' : 'Files'}
              {` • Max ${maxSize}MB${multiple ? ` • Up to ${maxFiles} files` : ''}`}
            </p>
          </div>
        </div>
      </div>

      {/* Helper Text */}
      {helperText && (
        <p className="mt-2 text-sm text-gray-500">{helperText}</p>
      )}

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="mt-2 space-y-1">
          {errors.map((error, index) => (
            <p key={index} className="text-sm text-red-600">{error}</p>
          ))}
        </div>
      )}

      {/* File List */}
      {files.length > 0 && (
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-700">
              {multiple ? `Selected Files (${files.length}/${maxFiles})` : 'Selected File'}
            </p>
            {multiple && files.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setFiles([]);
                  if (onChange) onChange(multiple ? [] : null);
                }}
                className="text-xs text-red-600 hover:text-red-800 font-medium"
              >
                Clear All
              </button>
            )}
          </div>
          
          {files.map((file, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200 hover:shadow-md transition-all">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  {getFileIcon(file.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                    {file.type === 'application/pdf' && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        PDF
                      </span>
                    )}
                    {file.type.startsWith('image/') && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Image
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              <button
                type="button"
                onClick={() => removeFile(index)}
                className="flex-shrink-0 p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                title="Remove file"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;