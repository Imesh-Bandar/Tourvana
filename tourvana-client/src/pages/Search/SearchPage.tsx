import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import SearchBar from '../../components/common/SearchBar';
import DateRangePicker from '../../components/common/DateRangePicker';
import Pagination from '../../components/common/Pagination';
import Spinner from '../../components/common/Spinner';

type Item = {
  _id: string;
  name?: string;
  title?: string;
  rating?: number;
  description?: string;
};

export default function SearchPage() {
  const [sp, setSp] = useSearchParams();
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  const page = Number(sp.get('page') ?? '1');
  const limit = Number(sp.get('limit') ?? '10');
  const from = sp.get('from') ?? '';
  const to = sp.get('to') ?? '';
  const location = sp.get('location') ?? '';
  const type = sp.get('type') ?? 'events';

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params: any = { page, limit, from: from || undefined, to: to || undefined, location: location || undefined };
        const endpoint = `/api/v1/search/${type}`;
        const res = await api.get(endpoint, { params });
        const data = res.data?.data || res.data;
        setItems(data?.items ?? data ?? []);
        setTotalPages(data?.totalPages ?? 1);
      } catch {
        setItems([]);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [page, limit, from, to, location, type]);

  const onSearch = (q: { q: string; location?: string }) => {
    const next = new URLSearchParams(sp);
    if (q.location) next.set('location', q.location);
    next.set('page', '1');
    setSp(next, { replace: true });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <SearchBar onSearch={onSearch} placeholder={`Search ${type}`} />
        <DateRangePicker
          from={from || undefined}
          to={to || undefined}
          onChange={(r) => {
            const next = new URLSearchParams(sp);
            if (r.from) next.set('from', r.from); else next.delete('from');
            if (r.to) next.set('to', r.to); else next.delete('to');
            next.set('page', '1');
            navigate({ search: next.toString() });
          }}
        />
      </div>
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <div className="p-8 text-center text-gray-600">No results found.</div>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((it) => (
            <li key={it._id} className="bg-white rounded border p-4">
              <h3 className="font-semibold">{it.title || it.name}</h3>
              <p className="text-sm text-gray-600 line-clamp-3">{it.description}</p>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={totalPages} onPageChange={(p) => {
        const next = new URLSearchParams(sp);
        next.set('page', String(p));
        setSp(next);
      }} />
    </div>
  );
}

