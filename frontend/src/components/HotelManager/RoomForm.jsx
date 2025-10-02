import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

const RoomForm = ({ room, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        room_number: '',
        room_type: 'single',
        price_per_night: '',
        capacity: 1,
        amenities: '',
        description: '',
        location: '',
        is_available: true
    });

    // Extended room types list
    const roomTypes = [
        'single', 'double', 'twin', 'suite', 'deluxe',
        'family', 'standard', 'executive', 'presidential', 'villa',
        'cottage', 'apartment', 'bungalow', 'penthouse', 'cabana', 'studio'
    ];

    useEffect(() => {
        
        if (room) {
            // Fill form with existing room data when editing
            setFormData({
                room_number: room.room_number || '',
                room_type: room.room_type || 'single',
                price_per_night: room.price_per_night || '',
                capacity: room.capacity || 1,
                amenities: Array.isArray(room.amenities) ? room.amenities.join(', ') : '',
                description: room.description || '',
                location: room.location || '',
                is_available: room.is_available !== undefined ? room.is_available : true
            });
        }
    }, [room]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate required fields
        if (!formData.room_number || !formData.room_type || !formData.price_per_night || !formData.location) {
            toast.error('Please fill in all required fields');
            return;
        }

        // Get user data from localStorage for manager_id
        const userData = JSON.parse(localStorage.getItem('user') || '{}');

        // Process form data
        const roomData = {
            ...formData,
            price_per_night: parseFloat(formData.price_per_night),
            capacity: parseInt(formData.capacity),
            amenities: formData.amenities.split(',').map(item => item.trim()).filter(Boolean),
            // Include manager_id from localStorage
            manager_id: userData.id || userData._id
        };

        // Submit to parent component
        onSave(roomData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Room Number*</label>
                    <input
                        type="text"
                        name="room_number"
                        value={formData.room_number}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Room Type*</label>
                    <select
                        name="room_type"
                        value={formData.room_type}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                    >
                        {roomTypes.map(type => (
                            <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Price per Night*</label>
                    <input
                        type="number"
                        name="price_per_night"
                        value={formData.price_per_night}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Capacity</label>
                    <input
                        type="number"
                        name="capacity"
                        value={formData.capacity}
                        onChange={handleChange}
                        min="1"
                        className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Location*</label>
                <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    placeholder="City, Country"
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                />
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Amenities</label>
                <input
                    type="text"
                    name="amenities"
                    value={formData.amenities}
                    onChange={handleChange}
                    placeholder="WiFi, TV, Air Conditioning (comma separated)"
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                />
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Description*</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows="3"
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                ></textarea>
            </div>

            <div className="flex items-center">
                <input
                    type="checkbox"
                    name="is_available"
                    checked={formData.is_available}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                />
                <label className="ml-2 text-sm">Room is available</label>
            </div>

            <div className="flex gap-2 pt-4 border-t">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                    {room ? 'Update Room' : 'Create Room'}
                </button>
            </div>
        </form>
    );
};

export default RoomForm;
