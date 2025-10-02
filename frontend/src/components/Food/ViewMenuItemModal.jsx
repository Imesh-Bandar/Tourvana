import React from 'react';
import { XIcon } from '@heroicons/react/outline';

const ViewMenuItemModal = ({ item, onClose }) => {
    if (!item) return null;

    const formatPrice = (price) => {
        // Handle both $numberDecimal format and regular numbers
        if (typeof price === 'object' && price?.$numberDecimal) {
            return parseFloat(price.$numberDecimal).toFixed(2);
        }
        return typeof price === 'number' ? price.toFixed(2) : parseFloat(price || 0).toFixed(2);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Menu Item Details</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 text-2xl"
                        >
                            <XIcon className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="space-y-6">
                        {/* Header with image and basic info */}
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="w-full md:w-1/3">
                                {item.image_url ? (
                                    <img
                                        src={item.image_url}
                                        alt={item.name}
                                        className="w-full h-48 object-cover rounded-lg"
                                        onError={(e) => {
                                            e.target.src = 'https://via.placeholder.com/300x300?text=No+Image';
                                        }}
                                    />
                                ) : (
                                    <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                                        <span className="text-gray-500">No Image Available</span>
                                    </div>
                                )}
                            </div>

                            <div className="w-full md:w-2/3">
                                <h1 className="text-xl font-bold text-gray-900">{item.name}</h1>
                                <div className="flex items-center mt-2">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${item.is_available
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-red-100 text-red-800'
                                        }`}>
                                        {item.is_available ? 'Available' : 'Unavailable'}
                                    </span>
                                    <span className="ml-2 px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
                                        {item.category}
                                    </span>
                                </div>
                                <p className="mt-4 text-gray-700">{item.description}</p>
                            </div>
                        </div>

                        {/* Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Item Details</h3>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Price:</span>
                                        <span className="font-medium">${formatPrice(item.price)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Category:</span>
                                        <span className="font-medium">{item.category}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Status:</span>
                                        <span className="font-medium">{item.is_available ? 'Available' : 'Unavailable'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Created:</span>
                                        <span className="font-medium">
                                            {new Date(item.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Last Updated:</span>
                                        <span className="font-medium">
                                            {new Date(item.updatedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Additional Information</h3>
                                <div className="space-y-3">
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-700">Ingredients:</h4>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {item.ingredients && item.ingredients.length > 0 ? (
                                                item.ingredients.map((ingredient, index) => (
                                                    <span key={index} className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                                                        {ingredient}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-gray-500">No ingredients listed</span>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-sm font-medium text-gray-700">Dietary Information:</h4>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {item.dietary_info && item.dietary_info.length > 0 ? (
                                                item.dietary_info.map((info, index) => (
                                                    <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                                        {info.replace('_', ' ')}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-gray-500">No dietary information</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4 border-t">
                            <button
                                onClick={onClose}
                                className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ViewMenuItemModal;
