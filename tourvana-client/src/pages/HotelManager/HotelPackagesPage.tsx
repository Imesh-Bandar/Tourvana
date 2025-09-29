import { useEffect, useState } from 'react';
import api from '../../lib/api';
import Spinner from '../../components/common/Spinner';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

type Package = { _id?: string; name: string; price: number; description?: string };

export default function HotelPackagesPage() {
  const [items, setItems] = useState<Package[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [edit, setEdit] = useState<Package | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/packages', { params: { page, limit: 10 } });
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
    if (!edit) return;
    try {
      if (edit._id) await api.put(`/api/v1/packages/${edit._id}`, edit);
      else await api.post('/api/v1/packages', edit);
      toast.success('Saved');
      setEdit(null);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Save failed');
    }
  };

  const onDelete = async (p: Package) => {
    await api.delete(`/api/v1/packages/${p._id}`);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Packages</h2>
        <button className="rounded bg-blue-600 text-white px-4 py-2" onClick={() => setEdit({ name: '', price: 0 })}>Create Package</button>
      </div>
      {loading ? <Spinner /> : items.length === 0 ? <div className="p-8 text-center text-gray-600">No packages.</div> : (
        <ul className="space-y-2">
          {items.map((p) => (
            <li key={p._id} className="bg-white rounded border p-4 flex justify-between">
              <div>
                <div className="font-medium">{p.name}</div>
                <div className="text-sm text-gray-600">${p.price}</div>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 border rounded" onClick={() => setEdit(p)}>Edit</button>
                <button className="px-3 py-1 border rounded" onClick={() => onDelete(p)}>Delete</button>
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
            <label className="block text-sm col-span-full">Description<textarea className="mt-1 w-full border rounded px-2 py-1" value={edit.description ?? ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></label>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="rounded bg-blue-600 text-white px-4 py-2">Save</button>
            <button type="button" className="rounded border px-4 py-2" onClick={() => setEdit(null)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}

