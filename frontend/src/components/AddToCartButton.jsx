import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ShoppingCartIcon } from '@heroicons/react/24/outline';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const AddToCartButton = ({ 
  item, 
  itemType, 
  providerId, 
  providerName, 
  quantity = 1, 
  className = "", 
  buttonText = "Add to Cart"
}) => {
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to your cart');
      navigate('/login');
      return;
    }

    // Check if user is a tourist
    const userRole = user.primary_role || user.role;
    if (userRole !== 'tourist') {
      toast.error('Only tourists can add items to cart');
      return;
    }
    
    setLoading(true);
    
    try {
      // Validate required fields
      if (!item || !itemType || !providerId) {
        throw new Error('Missing required item information');
      }
      
      const itemData = {
        itemId: item._id,
        itemType,
        providerId,
        providerName,
        name: item.name || item.title || item.package_name || 'Unnamed Item',
        price: item.price || item.price_per_person || item.total_price || 0,
        quantity,
        image_url: item.image_url || item.cover_image || item.images?.[0],
        special_instructions: '',
        description: item.description || ''
      };
      
      const response = await api.cart.addToCart(itemData);
      
      if (response.success) {
        toast.success('Item added to cart!');
        
        // Optionally trigger a cart count update in your global state/context
        if (window.dispatchEvent) {
          window.dispatchEvent(new CustomEvent('cart-updated'));
        }
      } else {
        throw new Error(response.message || 'Failed to add item to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error(error.message || 'Failed to add item to cart');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <button
      onClick={handleAddToCart}
      disabled={loading}
      className={`flex items-center justify-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed ${className}`}
    >
      {loading ? (
        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
      ) : (
        <>
          <ShoppingCartIcon className="h-5 w-5" />
          {buttonText}
        </>
      )}
    </button>
  );
};

export default AddToCartButton;
