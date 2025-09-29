import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import { useAuth } from '../../auth/AuthContext';
import FormInput from '../../components/form/FormInput';

export default function ProfileEditPage() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setName(user?.name ?? '');
  }, [user]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const form = new FormData();
      form.append('name', name);
      if (file) form.append('profile_picture', file);
      await api.put('/api/v1/auth/edit/profile', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Profile updated');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Edit Profile</h1>
      <form className="space-y-4" onSubmit={onSubmit}>
        <FormInput label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <label className="block">
          <span className="block text-sm font-medium text-gray-700">Profile picture</span>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <button type="submit" className="rounded bg-blue-600 text-white px-4 py-2" disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

