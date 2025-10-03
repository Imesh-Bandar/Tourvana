import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import imageCompression from 'browser-image-compression';

const AddMenuItemPage = () => {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    //
    const provider_id = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).id :    null;

    const [formData, setFormData] = useState({
        provider_id: provider_id,
        name: '',
        description: '',
        price: '',
        category: '',
        preparationTime: '',
        specialInstructions: '',
        ingredients: '',
        allergens: '',
        isAvailable: true
    });

    const categories = [
        'breakfast',
        'lunch',
        'dinner',
        'snacks',
        'beverages',
        'desserts'
    ];

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const compressImage = async (file) => {
        const options = {
            maxSizeMB: 1,
            maxWidthOrHeight: 1024,
            useWebWorker: true
        };

        try {
            const compressedFile = await imageCompression(file, options);
            return compressedFile;
        } catch (error) {
            console.error('Error compressing image:', error);
            throw new Error('Image compression failed');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (!imageFile) {
                toast.error('Please select an image');
                setLoading(false);
                return;
            }

            // Check file size before compression
            if (imageFile.size > 5 * 1024 * 1024) { // 5MB
                toast.error('Image size should be less than 5MB');
                setLoading(false);
                return;
            }

            // Compress image
            const compressedImage = await compressImage(imageFile);

            // First upload the image
            const imageFormData = new FormData();
            imageFormData.append('image', compressedImage);

            const uploadResponse = await api.gallery.uploadGalleryImage(imageFormData);
            if (!uploadResponse.success) {
                throw new Error('Image upload failed');
            }

            // Then create menu item with image URL
            const menuItemData = {
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price),
                category: formData.category,
                preparation_time: parseInt(formData.preparationTime),
                special_instructions: formData.specialInstructions,
                image_url: uploadResponse.imageUrl,
                is_available: formData.isAvailable,
                ingredients: formData.ingredients.split(',').map(i => i.trim()).filter(i => i),
                allergens: formData.allergens.split(',').map(i => i.trim()).filter(i => i)
            };

            const response = await api.foodProvider.createMenuItem(menuItemData);
            if (response.success) {
                toast.success('Menu item created successfully');
                navigate('/food-provider/dashboard');
            }
        } catch (error) {
            toast.error(error.message || 'Error creating menu item');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold mb-6">Add New Menu Item</h1>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Menu Item Image
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="w-full"
                            required
                        />
                        {imagePreview && (
                            <img
                                src={imagePreview}
                                alt="Preview"
                                className="mt-2 w-32 h-32 object-cover rounded"
                            />
                        )}
                    </div>

                    {/* Basic Information */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Name
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            required
                            className="w-full px-3 py-2 border rounded-lg"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Description
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            required
                            rows="3"
                            className="w-full px-3 py-2 border rounded-lg"
                        ></textarea>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Price
                            </label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleInputChange}
                                required
                                min="0"
                                step="0.01"
                                className="w-full px-3 py-2 border rounded-lg"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Category
                            </label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleInputChange}
                                required
                                className="w-full px-3 py-2 border rounded-lg"
                            >
                                <option value="">Select Category</option>
                                {categories.map(category => (
                                    <option key={category} value={category}>
                                        {category.charAt(0).toUpperCase() + category.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Preparation Time (minutes)
                        </label>
                        <input
                            type="number"
                            name="preparationTime"
                            value={formData.preparationTime}
                            onChange={handleInputChange}
                            required
                            min="1"
                            className="w-full px-3 py-2 border rounded-lg"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Special Instructions
                        </label>
                        <textarea
                            name="specialInstructions"
                            value={formData.specialInstructions}
                            onChange={handleInputChange}
                            rows="2"
                            className="w-full px-3 py-2 border rounded-lg"
                            placeholder="Any special preparation instructions"
                        ></textarea>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Ingredients (comma-separated)
                        </label>
                        <input
                            type="text"
                            name="ingredients"
                            value={formData.ingredients}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border rounded-lg"
                            placeholder="e.g., tomato, onion, garlic"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Allergens (comma-separated)
                        </label>
                        <input
                            type="text"
                            name="allergens"
                            value={formData.allergens}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border rounded-lg"
                            placeholder="e.g., nuts, dairy, gluten"
                        />
                    </div>

                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            name="isAvailable"
                            checked={formData.isAvailable}
                            onChange={handleInputChange}
                            className="mr-2"
                            id="isAvailable"
                        />
                        <label htmlFor="isAvailable" className="text-sm font-medium text-gray-700">
                            Available for Order
                        </label>
                    </div>

                    <div className="flex gap-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 disabled:bg-gray-400 transition-colors"
                        >
                            {loading ? 'Creating...' : 'Create Menu Item'}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate('/food-provider/dashboard')}
                            className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddMenuItemPage;