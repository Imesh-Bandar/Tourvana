import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import FormInput from '../../components/form/FormInput';

const PROVIDER_ROLES = ['customer', 'tour_guide', 'hotel_manager', 'event_manager', 'food_provider'] as const;
type RoleOption = typeof PROVIDER_ROLES[number];

export default function SignupPage() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<RoleOption>('customer');
  const [form, setForm] = useState<Record<string, any>>({ name: '', email: '', password: '' });
  const [files, setFiles] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);

  const next = () => setStep((s) => s + 1);
  const back = () => setStep((s) => s - 1);

  const submit = async () => {
    try {
      setLoading(true);
      const payload = new FormData();
      Object.entries({ ...form, role }).forEach(([k, v]) => payload.append(k, String(v)));
      if (files) Array.from(files).forEach((f) => payload.append('documents', f));
      await api.post('/api/v1/auth/register', payload, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Registration submitted');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Sign up</h1>
      {step === 1 && (
        <div className="space-y-4">
          <FormInput label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <FormInput label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <FormInput label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <div>
            <span className="block text-sm font-medium text-gray-700 mb-1">Choose role</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PROVIDER_ROLES.map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`px-3 py-2 rounded border ${role === r ? 'border-blue-600 text-blue-600' : 'border-gray-300'}`}
                  type="button"
                >
                  {r.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end">
            <button onClick={next} className="rounded bg-blue-600 text-white px-4 py-2">Next</button>
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-4">
          {role !== 'customer' ? (
            <>
              <FormInput label="Organization/Details" value={form.org ?? ''} onChange={(e) => setForm({ ...form, org: e.target.value })} />
              <label className="block">
                <span className="block text-sm font-medium text-gray-700">Upload verification documents</span>
                <input type="file" multiple onChange={(e) => setFiles(e.target.files)} className="mt-1" />
              </label>
            </>
          ) : (
            <p className="text-gray-600">No extra details needed for customers.</p>
          )}
          <div className="flex justify-between">
            <button onClick={back} className="rounded border px-4 py-2">Back</button>
            <button disabled={loading} onClick={submit} className="rounded bg-blue-600 text-white px-4 py-2">
              {loading ? 'Submitting...' : 'Create account'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

