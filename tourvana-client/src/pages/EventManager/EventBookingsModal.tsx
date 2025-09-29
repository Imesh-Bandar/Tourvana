import { useEffect, useState } from 'react';
import Modal from '../../components/common/Modal';
import api from '../../lib/api';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export default function EventBookingsModal({ eventId, open, onClose }: { eventId: string | undefined; open: boolean; onClose: () => void }) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    if (!eventId) return;
    setLoading(true);
    try {
      const res = await api.get(`/api/v1/bookings/event/${eventId}`);
      const data = res.data?.data || res.data;
      setItems(data?.items ?? data ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (open) load(); }, [open]);

  const updateStatus = async (id: string, status: string) => {
    await api.put(`/api/v1/bookings/${id}`, { status });
    toast.success('Updated');
    load();
  };

  return (
    <Modal open={open} onClose={onClose} title="Event Bookings">
      {loading ? <Spinner /> : items.length === 0 ? <div className="p-8 text-center text-gray-600">No bookings.</div> : (
        <ul className="space-y-2">
          {items.map((b) => (
            <li className="bg-white rounded border p-3 flex justify-between" key={b._id}>
              <div>
                <div className="font-medium">{b.user?.email ?? b.user_id}</div>
                <div className="text-sm text-gray-600">Status: {b.status}</div>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 border rounded" onClick={() => updateStatus(b._id, 'approved')}>Approve</button>
                <button className="px-3 py-1 border rounded" onClick={() => updateStatus(b._id, 'rejected')}>Reject</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

