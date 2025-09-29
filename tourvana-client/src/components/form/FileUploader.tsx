import React from 'react';

type Props = {
  label: string;
  onFiles: (files: FileList) => void;
  accept?: string;
  multiple?: boolean;
  error?: string;
};

export default function FileUploader({ label, onFiles, accept, multiple, error }: Props) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-700">{label}</span>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => e.target.files && onFiles(e.target.files)}
        className={`mt-1 block w-full rounded-md border ${error ? 'border-red-500' : 'border-gray-300'} px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
      />
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  );
}

