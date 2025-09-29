import { useEffect, useMemo, useState } from 'react';
import api from '../../lib/api';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import Spinner from '../../components/common/Spinner';

type PendingUser = {
  _id: string;
  name: string;
  email: string;
  primary_role: string;
  verification_status: string;
  roles?: any;
};

export default function AdminDashboard() {
  const [providerFilter, setProviderFilter] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<PendingUser[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState<PendingUser | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const params: any = { page, limit: 10 };
        if (providerFilter) params.provider = providerFilter;
        const res = await api.get('/api/v1/admin/users/pending-verification', { params });
        const data = res.data?.data || res.data;
        setUsers(data?.items ?? data ?? []);
        setTotalPages(data?.totalPages ?? 1);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [providerFilter, page]);

  const approve = async (user: PendingUser, provider: string, approved: boolean) => {
    const url = `/api/v1/admin/users/verify/${provider}`;
    await api.put(url, { userId: user._id, approved });
    setUsers((prev) => prev.filter((u) => u._id !== user._id));
    setSelected(null);
  };

  const approveDocs = async (user: PendingUser, provider: string) => {
    const url = `/api/v1/admin/users/verify/${provider}/documents`;
    await api.put(url, { status: 'approved', comments: 'All documents verified and approved' });
  };

  const providers = useMemo(() => ['tour_guide', 'hotel_manager', 'event_manager', 'food_provider'], []);

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
      <div className="flex gap-2 items-center">
        <label className="text-sm">Filter by provider:</label>
        <select value={providerFilter} onChange={(e) => setProviderFilter(e.target.value)} className="border rounded px-2 py-1">
          <option value="">All</option>
          {providers.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>
      {loading ? (
        <Spinner />
      ) : users.length === 0 ? (
        <div className="p-8 text-center text-gray-600">No pending users.</div>
      ) : (
        <div className="overflow-x-auto bg-white rounded border">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="p-2">Name</th>
                <th className="p-2">Email</th>
                <th className="p-2">Role</th>
                <th className="p-2">Status</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t">
                  <td className="p-2">{u.name}</td>
                  <td className="p-2">{u.email}</td>
                  <td className="p-2">{u.primary_role}</td>
                  <td className="p-2">{u.verification_status}</td>
                  <td className="p-2 flex gap-2">
                    <button className="px-2 py-1 border rounded" onClick={() => setSelected(u)}>View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <Modal open={!!selected} onClose={() => setSelected(null)} title="User Details">
        {selected && (
          <div className="space-y-2">
            <div><span className="font-medium">Name:</span> {selected.name}</div>
            <div><span className="font-medium">Email:</span> {selected.email}</div>
            <div><span className="font-medium">Primary Role:</span> {selected.primary_role}</div>
            <pre className="bg-gray-50 p-2 rounded overflow-x-auto text-xs">{JSON.stringify(selected.roles ?? {}, null, 2)}</pre>
            <div className="flex gap-2 pt-2">
              {providers.map((p) => (
                <button key={p} className="px-3 py-1 border rounded" onClick={() => approve(selected, p, true)}>Approve {p}</button>
              ))}
              {providers.map((p) => (
                <button key={p+':docs'} className="px-3 py-1 border rounded" onClick={() => approveDocs(selected, p)}>Approve Documents {p}</button>
              ))}
              <button className="px-3 py-1 border rounded" onClick={() => selected && approve(selected, selected.primary_role, false)}>Reject</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

