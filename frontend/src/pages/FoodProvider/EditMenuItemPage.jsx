import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import imageCompression from 'browser-image-compression';

const EditMenuItemPage = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        preparationTime: '',
        specialInstructions: '',
        ingredients: '',
        allergens: '',
        isAvailable: true,
        image: ''
    });

    const categories = [
        'breakfast',
        'lunch',
        'dinner',
        'snacks',
        'beverages',
        'desserts'
    ];

    useEffect(() => {
        fetchMenuItem();
    }, [id]);

    const fetchMenuItem = async () => {
        try {
            const response = await api.foodProvider.getMenuItemsByProvider(id);
            if (response.success) {
                const menuItem = response.data;
                setFormData({
                    ...menuItem,
                    ingredients: menuItem.ingredients.join(', '),
                    allergens: menuItem.allergens.join(', ')
                });
                setImagePreview(menuItem.image);
            }
        } catch (error) {
            toast.error('Error fetching menu item');
            navigate('/food-provider/dashboard');
        } finally {
            setLoading(false);
        }
    };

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
        setSaving(true);

        try {
            let imageUrl = formData.image_url;

            if (imageFile) {
                if (imageFile.size > 5 * 1024 * 1024) {
                    toast.error('Image size should be less than 5MB');
                    return;
                }

                const compressedImage = await compressImage(imageFile);
                const imageFormData = new FormData();
                imageFormData.append('image', compressedImage);

                const uploadResponse = await api.foodProvider.uploadMenuImage(imageFormData);
                if (!uploadResponse.success) {
                    throw new Error('Image upload failed');
                }
                imageUrl = uploadResponse.imageUrl;
            }

            const menuItemData = {
                ...formData,
                image_url: imageUrl,
                ingredients: formData.ingredients.split(',').map(i => i.trim()).filter(i => i),
                allergens: formData.allergens.split(',').map(i => i.trim()).filter(i => i)
            };

            const response = await api.foodProvider.updateMenuItem(id, menuItemData);
            if (response.success) {
                toast.success('Menu item updated successfully');
                navigate('/food-provider/dashboard');
            }
        } catch (error) {
            toast.error(error.message || 'Error updating menu item');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold mb-6">Edit Menu Item</h1>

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
                        />
                        <label className="text-sm font-medium text-gray-700">
                            Available for Order
                        </label>
                    </div>

                    <div className="flex gap-4">
                        <button
                            type="submit"
                            disabled={saving}
                            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 disabled:bg-gray-400"
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate('/food-provider/dashboard')}
                            className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditMenuItemPage;

