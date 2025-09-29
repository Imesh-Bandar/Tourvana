import { useEffect, useState } from 'react';
import api from '../../lib/api';
import Spinner from '../../components/common/Spinner';
import Pagination from '../../components/common/Pagination';
import { Event } from '../../types';
import toast from 'react-hot-toast';
import EventBookingsModal from './EventBookingsModal';

export default function EventsDashboard() {
  const [items, setItems] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editing, setEditing] = useState<Event | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [bookingsEventId, setBookingsEventId] = useState<string | undefined>();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/events/manager', { params: { page, limit: 10 } });
      const data = res.data?.data || res.data;
      setItems(data?.items ?? data ?? []);
      setTotalPages(data?.totalPages ?? 1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page]);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const form = new FormData();
      Object.entries(editing).forEach(([k, v]) => v != null && form.append(k, String(v)));
      if (image) form.append('image', image);
      if (editing._id) await api.put(`/api/v1/events/${editing._id}`, form);
      else await api.post('/api/v1/events', form);
      toast.success('Saved');
      setEditing(null);
      setImage(null);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Save failed');
    }
  };

  const onDelete = async (ev: Event) => {
    await api.delete(`/api/v1/events/${ev._id}`);
    load();
  };

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">My Events</h1>
        <button className="rounded bg-blue-600 text-white px-4 py-2" onClick={() => setEditing({
          title: '', description: '', event_date: '', start_time: '', end_time: '', price: 0, capacity: 0, manager_id: ''
        } as Event)}>Create Event</button>
      </div>

      {loading ? <Spinner /> : items.length === 0 ? <div className="p-8 text-center text-gray-600">No events.</div> : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((ev) => (
            <li key={ev._id} className="bg-white rounded border p-4 space-y-2">
              <div className="font-semibold">{ev.title}</div>
              <div className="text-sm text-gray-600">{ev.event_date} {ev.start_time}-{ev.end_time}</div>
              <div className="flex gap-2">
                <button className="px-3 py-1 border rounded" onClick={() => setEditing(ev)}>Edit</button>
                <button className="px-3 py-1 border rounded" onClick={() => onDelete(ev)}>Delete</button>
                <button className="px-3 py-1 border rounded" onClick={() => setBookingsEventId(ev._id)}>Bookings</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {editing && (
        <form onSubmit={onSave} className="bg-white rounded border p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-sm">Title<input className="mt-1 w-full border rounded px-2 py-1" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></label>
            <label className="block text-sm">Date<input type="date" className="mt-1 w-full border rounded px-2 py-1" value={editing.event_date} onChange={(e) => setEditing({ ...editing, event_date: e.target.value })} /></label>
            <label className="block text-sm">Start<input type="time" className="mt-1 w-full border rounded px-2 py-1" value={editing.start_time} onChange={(e) => setEditing({ ...editing, start_time: e.target.value })} /></label>
            <label className="block text-sm">End<input type="time" className="mt-1 w-full border rounded px-2 py-1" value={editing.end_time} onChange={(e) => setEditing({ ...editing, end_time: e.target.value })} /></label>
            <label className="block text-sm">Price<input type="number" className="mt-1 w-full border rounded px-2 py-1" value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} /></label>
            <label className="block text-sm">Capacity<input type="number" className="mt-1 w-full border rounded px-2 py-1" value={editing.capacity} onChange={(e) => setEditing({ ...editing, capacity: Number(e.target.value) })} /></label>
          </div>
          <label className="block text-sm">Description<textarea className="mt-1 w-full border rounded px-2 py-1" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></label>
          <label className="block text-sm">Image<input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] ?? null)} /></label>
          <div className="flex gap-2">
            <button type="submit" className="rounded bg-blue-600 text-white px-4 py-2">Save</button>
            <button type="button" className="rounded border px-4 py-2" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}
      <EventBookingsModal eventId={bookingsEventId} open={!!bookingsEventId} onClose={() => setBookingsEventId(undefined)} />
    </div>
  );
}

