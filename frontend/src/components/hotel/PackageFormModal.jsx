// Modal for creating/updating hotel packages with scrollable content
import React, { useEffect, useState } from 'react';

const PackageFormModal = ({
  isOpen,
  mode = 'create',
  initialValues,
  onClose,
  onSubmit,
  isSubmitting,
  rooms = []
}) => {
  const [form, setForm] = useState(initialValues);

  useEffect(() => {
    setForm(initialValues);
  }, [initialValues, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleNumber = (name, v) => {
    setForm((f) => ({ ...f, [name]: Number(v || 0) }));
  };

  const handleRoomToggle = (roomId) => {
    setForm((f) => {
      const set = new Set(f.room_ids || []);
      if (set.has(roomId)) set.delete(roomId);
      else set.add(roomId);
      return { ...f, room_ids: Array.from(set) };
    });
  };

  const submit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      {/* Container set to fixed height with flex layout */}
      <div className="bg-white rounded-xl w-full max-w-3xl h-[90vh] flex flex-col">
        {/* Sticky header */}
        <div className="px-6 py-4 border-b sticky top-0 bg-white z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">{mode === 'edit' ? 'Edit Package' : 'Create Package'}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
          </div>
        </div>

        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-6">
          <form id="package-form" onSubmit={submit} className="py-6 space-y-6">
            {/* name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={form.name || ''}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500"
                placeholder="Romantic Escape"
              />
            </div>

            {/* package_type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Package Type</label>
              <select
                name="package_type"
                value={form.package_type || 'standard'}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500"
              >
                <option value="standard">standard</option>
                <option value="romantic">romantic</option>
                <option value="family">family</option>
                <option value="business">business</option>
              </select>
            </div>

            {/* description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                name="description"
                rows={3}
                value={form.description || ''}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500"
                placeholder="Luxury suite with candlelight dinner and spa for couples"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* price_per_night */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price / Night (USD)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.price_per_night || 0}
                  onChange={(e) => handleNumber('price_per_night', e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* max_people */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max People</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.max_people || 1}
                  onChange={(e) => handleNumber('max_people', e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* rooms count (read-only) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Selected Rooms</label>
                <div className="px-3 py-2 border rounded-lg bg-gray-50">
                  {Array.isArray(form.room_ids) ? form.room_ids.length : 0}
                </div>
              </div>
            </div>

            {/* amenities (comma-separated) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amenities (comma-separated)</label>
              <input
                type="text"
                name="amenities"
                value={form.amenities || ''}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500"
                placeholder="Breakfast, Wi-Fi, Spa, Candlelight Dinner"
              />
            </div>

            {/* images (comma-separated) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Image URLs (comma-separated)</label>
              <input
                type="text"
                name="images"
                value={form.images || ''}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500"
                placeholder="https://..., https://..."
              />
            </div>

            {/* room_ids multi-select (checkbox list) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Attach Rooms</label>
              {rooms.length === 0 ? (
                <div className="text-sm text-gray-500">No rooms found. Save a room first.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 border rounded-lg p-3 max-h-64 overflow-y-auto">
                  {rooms.map((r) => {
                    const id = r._id;
                    const checked = (form.room_ids || []).includes(id);
                    return (
                      <label key={id} className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleRoomToggle(id)}
                          className="rounded border-gray-300"
                        />
                        <span>
                          {r.room_type} — {r.location || '-'} (${Number(r.price_per_night || 0).toFixed(2)})
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Sticky footer with actions */}
        <div className="px-6 py-4 border-t sticky bottom-0 bg-white z-10 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="package-form"
            disabled={isSubmitting}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-70"
          >
            {isSubmitting
              ? (mode === 'edit' ? 'Updating…' : 'Creating…')
              : (mode === 'edit' ? 'Update Package' : 'Create Package')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PackageFormModal;
