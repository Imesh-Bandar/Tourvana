import React, { useState } from 'react';

type Props = {
  onSearch: (query: { q: string; location?: string }) => void;
  placeholder?: string;
};

export default function SearchBar({ onSearch, placeholder }: Props) {
  const [q, setQ] = useState('');
  const [location, setLocation] = useState('');
  return (
    <form
      className="flex flex-col sm:flex-row gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch({ q, location });
      }}
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder ?? 'Search'}
        className="flex-1 rounded border border-gray-300 px-3 py-2"
      />
      <input
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Location"
        className="w-full sm:w-56 rounded border border-gray-300 px-3 py-2"
      />
      <button className="rounded bg-blue-600 text-white px-4 py-2" type="submit">Search</button>
    </form>
  );
}

