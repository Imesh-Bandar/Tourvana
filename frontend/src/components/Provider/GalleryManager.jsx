import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-hot-toast';
import { XMarkIcon, TrashIcon } from '@heroicons/react/24/outline';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';

const GalleryManager = () => {
    const { user } = useContext(AuthContext);
    const [images, setImages] = useState([]);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [uploadingImages, setUploadingImages] = useState(false);
    const [loading, setLoading] = useState(true);
    const [previewUrls, setPreviewUrls] = useState([]);

    useEffect(() => {
        fetchGalleryImages();
    }, []);

    const fetchGalleryImages = async () => {
        try {
            setLoading(true);
            const response = await api.gallery.getGalleryImages();

            if (response.success) {
                setImages(response.data || []);
            } else {
                console.error('Failed to fetch gallery images:', response.message);
                toast.error('Failed to load gallery images');
            }
        } catch (error) {
            console.error('Error fetching gallery images:', error);
            toast.error('Error loading gallery images');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files) {
            const filesArray = Array.from(e.target.files);

            // Filter out non-image files
            const imageFiles = filesArray.filter(file => file.type.startsWith('image/'));

            // Create preview URLs
            const newPreviewUrls = imageFiles.map(file => URL.createObjectURL(file));

            setSelectedFiles(prev => [...prev, ...imageFiles]);
            setPreviewUrls(prev => [...prev, ...newPreviewUrls]);
        }
    };

    const removeSelectedImage = (index) => {
        // Release the object URL to avoid memory leaks
        URL.revokeObjectURL(previewUrls[index]);

        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
        setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    };

    const handleUpload = async () => {
        if (selectedFiles.length === 0) {
            toast.error('Please select images to upload');
            return;
        }

        try {
            setUploadingImages(true);
            const formData = new FormData();

            selectedFiles.forEach(file => {
                formData.append('gallery_images', file);
            });

            const response = await api.gallery.uploadGalleryImages(formData);

            if (response.success) {
                toast.success('Images uploaded successfully');
                // Clear selected files and preview URLs
                setSelectedFiles([]);
                previewUrls.forEach(url => URL.revokeObjectURL(url));
                setPreviewUrls([]);
                // Refresh gallery
                fetchGalleryImages();
            } else {
                console.error('Failed to upload images:', response.message);
                toast.error(response.message || 'Failed to upload images');
            }
        } catch (error) {
            console.error('Error uploading images:', error);
            toast.error('Error uploading images');
        } finally {
            setUploadingImages(false);
        }
    };

    const handleDeleteImage = async (imageId) => {
        try {
            const confirmed = window.confirm('Are you sure you want to delete this image?');
            if (!confirmed) return;

            const response = await api.gallery.deleteGalleryImage(imageId);

            if (response.success) {
                toast.success('Image deleted successfully');
                // Remove the deleted image from state
                setImages(prev => prev.filter(img => img.id !== imageId));
            } else {
                console.error('Failed to delete image:', response.message);
                toast.error(response.message || 'Failed to delete image');
            }
        } catch (error) {
            console.error('Error deleting image:', error);
            toast.error('Error deleting image');
        }
    };

    if (!user || !['food_provider', 'tour_guide', 'hotel_manager', 'event_manager'].includes(user.primary_role)) {
        return (
            <div className="p-4">
                <p className="text-red-500">This feature is only available to service providers.</p>
            </div>
        );
    }

    return (
        <div className="p-4 bg-white rounded-lg shadow">
            <h2 className="text-2xl font-semibold mb-4">Gallery Management</h2>
            <p className="mb-4 text-gray-600">
                Add images to showcase your services. Customers will see these images on your profile.
            </p>

            {/* Upload Section */}
            <div className="mb-6 p-4 border border-dashed border-gray-300 rounded-lg">
                <h3 className="text-lg font-medium mb-2">Upload New Images</h3>

                {/* Preview Selected Images */}
                {previewUrls.length > 0 && (
                    <div className="mb-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {previewUrls.map((url, index) => (
                            <div key={index} className="relative group">
                                <img
                                    src={url}
                                    alt={`Preview ${index}`}
                                    className="h-24 w-24 object-cover rounded-lg"
                                />
                                <button
                                    onClick={() => removeSelectedImage(index)}
                                    className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <XMarkIcon className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* File Input */}
                <div className="flex items-center">
                    <label className="flex-1">
                        <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleFileChange}
                            className="hidden"
                        />
                        <div className="cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg text-center">
                            Select Images
                        </div>
                    </label>
                    <button
                        onClick={handleUpload}
                        disabled={uploadingImages || selectedFiles.length === 0}
                        className={`ml-2 px-4 py-2 rounded-lg text-white ${uploadingImages || selectedFiles.length === 0
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-primary-500 hover:bg-primary-600'
                            }`}
                    >
                        {uploadingImages ? 'Uploading...' : 'Upload'}
                    </button>
                </div>
                <p className="mt-2 text-sm text-gray-500">
                    You can upload up to 20 images in JPG, PNG, or WebP format.
                </p>
            </div>

            {/* Gallery Section */}
            <div className="mt-6">
                <h3 className="text-lg font-medium mb-2">Your Gallery</h3>
                {loading ? (
                    <div className="flex justify-center p-8">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
                    </div>
                ) : images.length === 0 ? (
                    <p className="text-gray-500 text-center p-4">No gallery images found. Upload some images to get started.</p>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {images.map((image) => (
                            <div key={image.id} className="relative group">
                                <img
                                    src={image.url}
                                    alt="Gallery image"
                                    className="w-full h-32 object-cover rounded-lg"
                                />
                                <button
                                    onClick={() => handleDeleteImage(image.id)}
                                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <TrashIcon className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default GalleryManager;