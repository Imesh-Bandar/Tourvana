import { useEffect, useState } from 'react';
import api from '../../lib/api';
import Spinner from '../../components/common/Spinner';
import Pagination from '../../components/common/Pagination';
import { useAuth } from '../../auth/AuthContext';

export default function BookingHistoryPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!user?._id) return;
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/api/v1/bookings`, { params: { userId: user._id, page, limit: 10 } });
        const data = res.data?.data || res.data;
        setItems(data?.items ?? data ?? []);
        setTotalPages(data?.totalPages ?? 1);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?._id, page]);

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-semibold">My Bookings</h1>
      {loading ? <Spinner /> : items.length === 0 ? <div className="p-8 text-center text-gray-600">No bookings yet.</div> : (
        <ul className="space-y-2">
          {items.map((b) => (
            <li key={b._id} className="bg-white rounded border p-4 flex justify-between">
              <div>
                <div className="font-medium">{b.event?.title ?? 'Booking'}</div>
                <div className="text-sm text-gray-600">Status: {b.status}</div>
              </div>
              <div className="text-sm">{b.createdAt?.slice(0,10)}</div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}

