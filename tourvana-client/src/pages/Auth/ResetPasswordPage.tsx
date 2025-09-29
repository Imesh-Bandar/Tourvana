import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import FormInput from '../../components/form/FormInput';

export default function ResetPasswordPage() {
  const [sp] = useSearchParams();
  const token = sp.get('token');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return toast.error('Password is required');
    try {
      setLoading(true);
      await api.post('/api/v1/auth/reset-password', { token, password });
      toast.success('Password reset successful');
    } catch {
      toast.error('Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Reset Password</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <FormInput label="New Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="w-full rounded bg-blue-600 text-white px-4 py-2" disabled={loading}>
          {loading ? 'Resetting...' : 'Reset password'}
        </button>
      </form>
    </div>
  );
}

