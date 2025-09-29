import { useEffect, useState } from 'react';
import api from '../../lib/api';
import Spinner from '../../components/common/Spinner';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

type Room = { _id?: string; name: string; price: number; capacity: number; is_active?: boolean };

export default function HotelDashboard() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [edit, setEdit] = useState<Room | null>(null);
  const [image, setImage] = useState<File | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/rooms', { params: { page, limit: 10 } });
      const data = res.data?.data || res.data;
      setRooms(data?.items ?? data ?? []);
      setTotalPages(data?.totalPages ?? 1);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, [page]);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    try {
      const form = new FormData();
      form.append('name', edit.name);
      form.append('price', String(edit.price));
      form.append('capacity', String(edit.capacity));
      if (image) form.append('image', image);
      if (edit._id) await api.put(`/api/v1/rooms/${edit._id}`, form);
      else await api.post('/api/v1/rooms', form);
      toast.success('Saved');
      setEdit(null);
      setImage(null);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Save failed');
    }
  };

  const onDelete = async (r: Room) => {
    await api.delete(`/api/v1/rooms/${r._id}`);
    load();
  };

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Rooms</h1>
        <button className="rounded bg-blue-600 text-white px-4 py-2" onClick={() => setEdit({ name: '', price: 0, capacity: 1 })}>Create Room</button>
      </div>

      {loading ? <Spinner /> : rooms.length === 0 ? <div className="p-8 text-center text-gray-600">No rooms.</div> : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rooms.map((r) => (
            <li key={r._id} className="bg-white rounded border p-4 space-y-2">
              <div className="font-semibold">{r.name}</div>
              <div className="text-sm text-gray-600">Capacity: {r.capacity} · ${r.price}</div>
              <div className="flex gap-2">
                <button className="px-3 py-1 border rounded" onClick={() => setEdit(r)}>Edit</button>
                <button className="px-3 py-1 border rounded" onClick={() => onDelete(r)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {edit && (
        <form onSubmit={onSave} className="bg-white rounded border p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block text-sm">Name<input className="mt-1 w-full border rounded px-2 py-1" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></label>
            <label className="block text-sm">Price<input type="number" className="mt-1 w-full border rounded px-2 py-1" value={edit.price} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })} /></label>
            <label className="block text-sm">Capacity<input type="number" className="mt-1 w-full border rounded px-2 py-1" value={edit.capacity} onChange={(e) => setEdit({ ...edit, capacity: Number(e.target.value) })} /></label>
          </div>
          <label className="block text-sm">Image<input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] ?? null)} /></label>
          <div className="flex gap-2">
            <button type="submit" className="rounded bg-blue-600 text-white px-4 py-2">Save</button>
            <button type="button" className="rounded border px-4 py-2" onClick={() => setEdit(null)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}

