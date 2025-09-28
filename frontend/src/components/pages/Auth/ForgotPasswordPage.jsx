import React, { useState } from 'react';
import api from '../../../services/api.js';

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      if (data.success) {
        setMessage('Password reset link sent to your email');
        setError('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md bg-white p-6 rounded shadow">
        <h2 className="text-xl font-semibold text-center mb-4">Forgot your password?</h2>
        <p className="text-sm text-center mb-4">Enter the email address associated with your account</p>
        {message && <div className="text-green-600 text-center mb-2">{message}</div>}
        {error && <div className="text-red-600 text-center mb-2">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-3 py-2 border rounded"
          />
          <button
            type="submit"
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded"
          >
            Send reset link
          </button>
        </form>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;