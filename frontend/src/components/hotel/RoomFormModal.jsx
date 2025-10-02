// UPDATED: modal now edits `location` (string) instead of `location_id`
// Keeps scrollable overlay + outside-click-to-close + Cancel button behavior

import React, { useEffect, useState } from 'react';

export default function RoomFormModal({
  isOpen,
  mode = 'create',            // 'create' | 'edit'
  initialValues,
  onClose,
  onSubmit,                   // (payload) => Promise<void>
  isSubmitting = false,
}) {

    const manager_id = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).id : null;  

  // UPDATED: default shape includes `location`
  const safeInit = {
    room_type: '',
    description: '',
    price_per_night: 0,
    capacity: 1,
    amenities: '',
    images: '',
    is_available: true,
    location: '', // UPDATED
    ...(initialValues || {})
  };

  const [form, setForm] = useState(safeInit);

  useEffect(() => {
    if (isOpen) {
      setForm({
        manager_id: manager_id,
        room_type: initialValues?.room_type ?? 'standard',
        description: initialValues?.description ?? '',
        price_per_night: initialValues?.price_per_night ?? 0,
        capacity: initialValues?.capacity ?? 1,
        amenities: Array.isArray(initialValues?.amenities)
          ? initialValues.amenities.join(', ')
          : (initialValues?.amenities ?? ''),
        images: Array.isArray(initialValues?.images)
          ? initialValues.images.join(', ')
          : (initialValues?.images ?? ''),
        is_available: initialValues?.is_available ?? true,
        location: initialValues?.location ?? '' // UPDATED
        
      });
    }
  }, [isOpen, initialValues]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    const payload = {
      room_type: form.room_type,
      description: form.description,
      price_per_night: Number(form.price_per_night || 0),
      capacity: Number(form.capacity || 1),
      amenities: String(form.amenities || '').split(',').map(s => s.trim()).filter(Boolean),
      images: String(form.images || '').split(',').map(s => s.trim()).filter(Boolean),
      is_available: Boolean(form.is_available),
      location: form.location || undefined, // UPDATED
    };
    onSubmit(payload);
  };

  return (
    // Scrollable overlay; click outside closes
    <div
      className="fixed inset-0 z-50 bg-black/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-form-title"
      onClick={onClose}
    >
      {/* Dialog container; stop propagation to keep clicks inside */}
      <div
        className="bg-white rounded-lg w-full max-w-2xl mx-auto p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <h3 id="room-form-title" className="text-lg font-semibold">
            {mode === 'edit' ? 'Edit Room' : 'Add Room'}
          </h3>
          <button
            onClick={onClose}
            className="text-2xl leading-none"
            aria-label="Close"
            disabled={isSubmitting}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-600">Room Type</label>
            <select
              className="w-full border rounded-lg px-3 py-2"
              value={form.room_type}
              onChange={(e) => setForm({ ...form, room_type: e.target.value })}
              required
            >
              <option value="standard">Standard</option>
              <option value="deluxe">Deluxe</option>
              <option value="suite">Suite</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-600">Capacity</label>
            <input
              type="number"
              min={1}
              className="w-full border rounded-lg px-3 py-2"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value || 1) })}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-sm text-gray-600">Description</label>
            <textarea
              rows={3}
              className="w-full border rounded-lg px-3 py-2"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="text-sm text-gray-600">Price / Night</label>
            <input
              type="number"
              min={0}
              step="0.01"
              className="w-full border rounded-lg px-3 py-2"
              value={form.price_per_night}
              onChange={(e) => setForm({ ...form, price_per_night: Number(e.target.value || 0) })}
              required
            />
          </div>

          <div>
            <label className="text-sm text-gray-600">Available</label>
            <select
              className="w-full border rounded-lg px-3 py-2"
              value={form.is_available ? 'yes' : 'no'}
              onChange={(e) => setForm({ ...form, is_available: e.target.value === 'yes' })}
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-sm text-gray-600">Amenities (comma separated)</label>
            <input
              className="w-full border rounded-lg px-3 py-2"
              placeholder="WiFi, AC, TV"
              value={form.amenities}
              onChange={(e) => setForm({ ...form, amenities: e.target.value })}
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-sm text-gray-600">Images (comma separated URLs)</label>
            <input
              className="w-full border rounded-lg px-3 py-2"
              placeholder="https://..., https://..."
              value={form.images}
              onChange={(e) => setForm({ ...form, images: e.target.value })}
            />
          </div>

          {/* UPDATED: Location is a simple string now */}
          <div className="md:col-span-2">
            <label className="text-sm text-gray-600">Location</label> {/* UPDATED label */}
            <input
              className="w-full border rounded-lg px-3 py-2"
              placeholder="e.g., kandy"
              value={form.location || ''} // UPDATED binding
              onChange={(e) => setForm({ ...form, location: e.target.value })} // UPDATED
            />
          </div>

          <div className="md:col-span-2 flex justify-end gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-60"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : (mode === 'edit' ? 'Update' : 'Save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
