import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  ArrowLeftIcon,
  TrashIcon,
  PlusIcon,
  MinusIcon,
  ShoppingBagIcon
} from '@heroicons/react/24/outline';

const CartPage = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState(null);
  const [updatingItems, setUpdatingItems] = useState(new Set());

  useEffect(() => {
    if (user) {
      fetchCart();
    }
  }, [user]);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await api.cart.getCart();
      if (response.success) {
        setCart(response.data);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
      toast.error('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (item, newQuantity) => {
    if (newQuantity < 1) {
      removeItem(item);
      return;
    }

    const itemKey = `${item.item_type}_${item.item_id}`;
    setUpdatingItems(prev => new Set(prev).add(itemKey));

    try {
      const response = await api.cart.updateCartItem({
        item_id: item.item_id,
        item_type: item.item_type,
        quantity: newQuantity
      });

      if (response.success) {
        setCart(response.data);
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
      toast.error('Failed to update quantity');
    } finally {
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemKey);
        return newSet;
      });
    }
  };

  const removeItem = async (item) => {
    const itemKey = `${item.item_type}_${item.item_id}`;
    setUpdatingItems(prev => new Set(prev).add(itemKey));

    try {
      const response = await api.cart.removeFromCart(item.item_id, item.item_type);
      if (response.success) {
        setCart(response.data);
        toast.success('Item removed from cart');
      }
    } catch (error) {
      console.error('Error removing item:', error);
      toast.error('Failed to remove item');
    } finally {
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemKey);
        return newSet;
      });
    }
  };

  const clearCart = async () => {
    if (!window.confirm('Are you sure you want to clear your cart?')) {
      return;
    }

    try {
      const response = await api.cart.clearCart();
      if (response.success) {
        setCart(response.data);
        toast.success('Cart cleared');
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
      toast.error('Failed to clear cart');
    }
  };

  const proceedToCheckout = () => {
    if (!cart || cart.items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    navigate('/booking/food-order', {
      state: {
        cartItems: cart.items,
        totalAmount: cart.subtotal
      }
    });
  };

  const formatPrice = (price) => {
    return typeof price === 'number' ? price.toFixed(2) : parseFloat(price || 0).toFixed(2);
  };

  const getItemName = (item) => {
    return item.name || item.item_details?.name || item.item_details?.display_name || 'Unknown Item';
  };

  const getItemPrice = (item) => {
    if (item.price) return item.price;
    if (item.item_details?.discounted_price?.$numberDecimal) return parseFloat(item.item_details.discounted_price.$numberDecimal);
    if (item.item_details?.price) return item.item_details.price;
    if (item.item_details?.total_price?.$numberDecimal) return parseFloat(item.item_details.total_price.$numberDecimal);
    return 0;
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Login</h2>
          <p className="text-gray-600 mb-4">You need to login to view your cart</p>
          <button
            onClick={() => navigate('/signin')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeftIcon className="w-5 h-5 mr-2" />
              Continue Shopping
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
            {cart && cart.items.length > 0 && (
              <button
                onClick={clearCart}
                className="text-red-600 hover:text-red-700 text-sm"
              >
                Clear Cart
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!cart || cart.items.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingBagIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Add some delicious items to get started!</p>
            <button
              onClick={() => navigate('/browse/food')}
              className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors"
            >
              Browse Food
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Cart Items ({cart.total_items})
                  </h2>
                </div>

                <div className="divide-y divide-gray-200">
                  {cart.items.map((item, index) => {
                    const itemKey = `${item.item_type}_${item.item_id}`;
                    const isUpdating = updatingItems.has(itemKey);
                    const itemName = getItemName(item);
                    const itemPrice = getItemPrice(item);

                    return (
                      <div key={index} className="p-6">
                        <div className="flex items-center space-x-4">
                          {/* Item Image */}
                          <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                            {item.image_url || item.item_details?.image_url ? (
                              <img
                                src={item.image_url || item.item_details?.image_url}
                                alt={itemName}
                                className="w-16 h-16 object-cover rounded-lg"
                              />
                            ) : (
                              <span className="text-2xl">
                                {item.item_type === 'package' ? '🍽️' : '🍲'}
                              </span>
                            )}
                          </div>

                          {/* Item Details */}
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">{itemName}</h3>
                            <p className="text-sm text-gray-600 capitalize">
                              {item.item_type === 'package' ? 'Food Package' : 'Menu Item'}
                            </p>
                            <p className="text-lg font-bold text-orange-600">
                              ${formatPrice(itemPrice)}
                            </p>
                            {item.special_instructions && (
                              <p className="text-xs text-gray-500 mt-1">
                                Note: {item.special_instructions}
                              </p>
                            )}
                          </div>

                          {/* Quantity Controls */}
                          <div className="flex items-center space-x-3">
                            <button
                              onClick={() => updateQuantity(item, item.quantity - 1)}
                              disabled={isUpdating || item.quantity <= 1}
                              className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors disabled:opacity-50"
                            >
                              <MinusIcon className="w-4 h-4" />
                            </button>

                            <span className="font-semibold text-lg w-8 text-center">
                              {isUpdating ? '...' : item.quantity}
                            </span>

                            <button
                              onClick={() => updateQuantity(item, item.quantity + 1)}
                              disabled={isUpdating}
                              className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors disabled:opacity-50"
                            >
                              <PlusIcon className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Remove Button */}
                          <button
                            onClick={() => removeItem(item)}
                            disabled={isUpdating}
                            className="text-red-600 hover:text-red-700 p-2 disabled:opacity-50"
                          >
                            <TrashIcon className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span>Subtotal ({cart.total_items} items)</span>
                    <span>${formatPrice(cart.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span>$5.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (8%)</span>
                    <span>${formatPrice(cart.subtotal * 0.08)}</span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span>${formatPrice(cart.subtotal + 5 + (cart.subtotal * 0.08))}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={proceedToCheckout}
                  disabled={cart.items.length === 0}
                  className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Proceed to Checkout
                </button>

                <button
                  onClick={() => navigate('/browse/food')}
                  className="w-full mt-3 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;