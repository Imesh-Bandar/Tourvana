import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../lib/api';
import Spinner from '../../components/common/Spinner';

export default function ProviderDetailsPage() {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api
      .get(`/api/v1/search/provider/${id}`)
      .then((res) => setData(res.data?.data ?? res.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (!data) return <div className="p-6">Not found</div>;

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-semibold">{data.name || data.title}</h1>
      <p className="text-gray-600">{data.description}</p>
    </div>
  );
}

