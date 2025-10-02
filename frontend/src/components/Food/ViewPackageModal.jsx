import React from 'react';
import { XIcon } from '@heroicons/react/outline';

const ViewPackageModal = ({ packageData, onClose }) => {
    if (!packageData) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Package Details</h2>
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
                                {packageData.image_url ? (
                                    <img
                                        src={packageData.image_url}
                                        alt={packageData.name}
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
                                <h1 className="text-xl font-bold text-gray-900">{packageData.name}</h1>
                                <div className="flex items-center mt-2">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${packageData.is_available
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                        }`}>
                                        {packageData.is_available ? 'Available' : 'Unavailable'}
                                    </span>
                                    <span className="ml-2 px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
                                        {packageData.category}
                                    </span>
                                </div>
                                <p className="mt-4 text-gray-700">{packageData.description}</p>
                            </div>
                        </div>

                        {/* Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Package Details</h3>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Price:</span>
                                        <span className="font-medium">${parseFloat(packageData.price).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Category:</span>
                                        <span className="font-medium">{packageData.category}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Serves:</span>
                                        <span className="font-medium">{packageData.serves} people</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Preparation Time:</span>
                                        <span className="font-medium">{packageData.preparation_time} mins</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Status:</span>
                                        <span className="font-medium">{packageData.is_available ? 'Available' : 'Unavailable'}</span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Package Items</h3>
                                <div className="space-y-3">
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {packageData.items && packageData.items.length > 0 ? (
                                            packageData.items.map((item, index) => (
                                                <div key={index} className="px-3 py-2 bg-orange-50 text-orange-800 rounded-lg flex items-center">
                                                    <span>{item}</span>
                                                </div>
                                            ))
                                        ) : (
                                            <span className="text-gray-500">No items listed</span>
                                        )}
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

export default ViewPackageModal;
