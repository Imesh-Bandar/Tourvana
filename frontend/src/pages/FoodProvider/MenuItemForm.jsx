import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { foodProviderAPI } from '../../services/api';

const MenuItemForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    image_url: '',
    is_available: true,
    ingredients: '',
    dietary_info: ''
  });

  useEffect(() => {
    if (id) {
      fetchMenuItem();
    }
  }, [id]);

  const fetchMenuItem = async () => {
    try {
      setLoading(true);
      const response = await foodProviderAPI.getMenuItemById(id);
      if (response.success) {
        const item = response.data;
        setFormData({
          name: item.name,
          description: item.description,
          price: item.price.$numberDecimal || item.price,
          category: item.category,
          image_url: item.image_url,
          is_available: item.is_available,
          ingredients: item.ingredients.join(', '),
          dietary_info: item.dietary_info.join(', ')
        });
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const data = {
        ...formData,
        price: parseFloat(formData.price),
        ingredients: formData.ingredients.split(',').map(i => i.trim()),
        dietary_info: formData.dietary_info.split(',').map(i => i.trim())
      };

      const response = id 
        ? await foodProviderAPI.updateMenuItem(id, data)
        : await foodProviderAPI.createMenuItem(data);

      if (response.success) {
        navigate('/food-provider/dashboard');
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">{id ? 'Edit' : 'Add'} Menu Item</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Form fields */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          
          {/* Add other form fields similarly */}
        </div>

        {error && <div className="text-red-500">{error}</div>}

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => navigate('/food-provider/dashboard')}
            className="px-4 py-2 bg-gray-200 rounded"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-orange-500 text-white rounded"
          >
            {loading ? 'Saving...' : id ? 'Update' : 'Create'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MenuItemForm;
