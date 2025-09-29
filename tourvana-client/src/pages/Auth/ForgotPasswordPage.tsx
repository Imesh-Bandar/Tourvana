import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import FormInput from '../../components/form/FormInput';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return toast.error('Email is required');
    try {
      setLoading(true);
      await api.post('/api/v1/auth/forgot-password', { email });
      toast.success('If your email exists, a reset link was sent');
    } catch {
      toast.error('Failed to request reset');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Forgot Password</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <FormInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button type="submit" className="w-full rounded bg-blue-600 text-white px-4 py-2" disabled={loading}>
          {loading ? 'Sending...' : 'Send reset link'}
        </button>
      </form>
    </div>
  );
}

