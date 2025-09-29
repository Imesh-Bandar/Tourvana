import { useEffect, useState } from 'react';
import api from '../../lib/api';

export default function HotelReportsPage() {
  const [csv, setCsv] = useState<string>('');
  useEffect(() => {
    api.get('/api/v1/rooms/report', { responseType: 'text' }).then((res) => setCsv(res.data));
  }, []);

  const download = () => {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rooms-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Reports</h2>
      <button onClick={download} className="rounded bg-blue-600 text-white px-4 py-2">Download CSV</button>
      <pre className="bg-gray-50 p-3 rounded overflow-x-auto text-xs">{csv || 'No data'}</pre>
    </div>
  );
}

