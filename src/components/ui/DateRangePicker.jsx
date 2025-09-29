import React from 'react';
import { Calendar } from 'lucide-react';

export const DateRangePicker = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  label,
  error,
  className = '',
}) => {
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className={`mb-4 ${className}`}>
      {label && <label className="form-label">{label}</label>}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="date"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            min={today}
            className="form-input pl-10"
            placeholder="Start date"
          />
          <label className="absolute -top-2 left-2 bg-white px-1 text-xs text-gray-600">
            From
          </label>
        </div>
        
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="date"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            min={startDate || today}
            className="form-input pl-10"
            placeholder="End date"
          />
          <label className="absolute -top-2 left-2 bg-white px-1 text-xs text-gray-600">
            To
          </label>
        </div>
      </div>
      
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};