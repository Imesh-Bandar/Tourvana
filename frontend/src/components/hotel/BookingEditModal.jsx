// src/components/hotel/BookingEditModal.jsx
// Purpose: manager can update booking fields (dates, amount, guests, note)

import React, { useEffect, useState } from 'react';

const toDateInput = (v) => {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d.getTime())) return '';
  // yyyy-mm-dd
  return d.toISOString().slice(0, 10);
};

const BookingEditModal = ({ isOpen, initialValues, onClose, onSubmit, isSubmitting }) => {
  const [form, setForm] = useState({
    _id: '',
    start_date: '',
    end_date: '',
    total_amount: 0,
    number_of_guests: 1,
    manager_response: '',
  });

  useEffect(() => {
    if (isOpen && initialValues) {
      setForm({
        _id: initialValues._id,
        start_date: toDateInput(initialValues.start_date),
        end_date: toDateInput(initialValues.end_date),
        total_amount: Number(initialValues.total_amount || 0),
        number_of_guests: Number(initialValues.number_of_guests || 1),
        manager_response: initialValues.manager_response || '',
      });
    }
  }, [isOpen, initialValues]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === 'total_amount' || name === 'number_of_guests' ? Number(value) : value }));
  };

  const submit = (e) => {
    e.preventDefault();
    // convert date inputs back to ISO to send to backend
    const payload = {
      ...form,
      start_date: form.start_date ? new Date(form.start_date).toISOString() : undefined,
      end_date: form.end_date ? new Date(form.end_date).toISOString() : undefined,
    };
    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <form onSubmit={submit} className="bg-white rounded-xl w-full max-w-lg p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Edit Booking</h2>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Check-in</label>
            <input
              type="date"
              name="start_date"
              value={form.start_date}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Check-out</label>
            <input
              type="date"
              name="end_date"
              value={form.end_date}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Guests</label>
            <input
              type="number"
              min="1"
              name="number_of_guests"
              value={form.number_of_guests}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Amount</label>
            <input
              type="number"
              min="0"
              step="0.01"
              name="total_amount"
              value={form.total_amount}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Manager Note</label>
          <textarea
            name="manager_response"
            value={form.manager_response}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2"
            rows={3}
            placeholder="Internal note or message to customer"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-60"
          >
            {isSubmitting ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookingEditModal;
