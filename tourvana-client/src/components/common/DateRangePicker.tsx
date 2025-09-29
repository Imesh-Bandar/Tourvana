import React from 'react';

type Props = {
  from?: string;
  to?: string;
  onChange: (range: { from?: string; to?: string }) => void;
};

export default function DateRangePicker({ from, to, onChange }: Props) {
  return (
    <div className="flex gap-2 items-end">
      <label className="block">
        <span className="block text-sm">From</span>
        <input type="date" value={from ?? ''} onChange={(e) => onChange({ from: e.target.value, to })} className="rounded border border-gray-300 px-3 py-2" />
      </label>
      <label className="block">
        <span className="block text-sm">To</span>
        <input type="date" value={to ?? ''} onChange={(e) => onChange({ from, to: e.target.value })} className="rounded border border-gray-300 px-3 py-2" />
      </label>
    </div>
  );
}

