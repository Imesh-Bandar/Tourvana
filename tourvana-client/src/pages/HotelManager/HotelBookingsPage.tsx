import { useEffect, useState } from 'react';
import api from '../../lib/api';
import Spinner from '../../components/common/Spinner';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

export default function HotelBookingsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/rooms/bookings', { params: { page, limit: 10 } });
      const data = res.data?.data || res.data;
      setItems(data?.items ?? data ?? []);
      setTotalPages(data?.totalPages ?? 1);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, [page]);

  const updateStatus = async (id: string, status: string) => {
    await api.put(`/api/v1/rooms/bookings/${id}`, { status });
    toast.success('Updated');
    load();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Room Bookings</h2>
      {loading ? <Spinner /> : items.length === 0 ? <div className="p-8 text-center text-gray-600">No bookings.</div> : (
        <ul className="space-y-2">
          {items.map((b) => (
            <li key={b._id} className="bg-white rounded border p-4 flex justify-between">
              <div>
                <div className="font-medium">{b.room?.name ?? 'Room'}</div>
                <div className="text-sm text-gray-600">User: {b.user?.email ?? b.userId} · Status: {b.status}</div>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 border rounded" onClick={() => updateStatus(b._id, 'approved')}>Approve</button>
                <button className="px-3 py-1 border rounded" onClick={() => updateStatus(b._id, 'rejected')}>Reject</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}

