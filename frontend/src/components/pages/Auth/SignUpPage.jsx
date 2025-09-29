import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../../contexts/AuthContext.jsx'

function SignUpPage() {
  const navigate = useNavigate();
  const { register, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('tourist');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await register({ name, email, password, role });
      navigate('/');
    } catch (err) {
      setError(err?.message || 'Failed to sign up');
    }
  }

  return (
    <div style={{ maxWidth: 520, margin: '48px auto', padding: 24 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Create your account</h1>
      {error ? (
        <div style={{ background: '#ffe6e6', color: '#b30000', padding: 12, borderRadius: 8, marginBottom: 12 }}>
          {error}
        </div>
      ) : null}
      <form onSubmit={handleSubmit}>
        <label style={{ display: 'block', marginBottom: 8 }}>Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #ccc', marginBottom: 12 }}
        />
        <label style={{ display: 'block', marginBottom: 8 }}>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #ccc', marginBottom: 12 }}
        />
        <label style={{ display: 'block', marginBottom: 8 }}>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #ccc', marginBottom: 12 }}
        />
        <label style={{ display: 'block', marginBottom: 8 }}>Role</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #ccc', marginBottom: 16 }}
        >
          <option value="tourist">Tourist</option>
          <option value="tour_guide">Tour Guide</option>
          <option value="food_provider">Food Provider</option>
          <option value="event_manager">Event Manager</option>
          <option value="hotel_manager">Hotel Manager</option>
        </select>
        <button
          type="submit"
          disabled={loading}
          style={{ width: '100%', padding: 12, borderRadius: 8, border: 'none', background: '#111827', color: 'white', fontWeight: 600 }}
        >
          {loading ? 'Creating…' : 'Create account'}
        </button>
      </form>
      <div style={{ marginTop: 12, fontSize: 14 }}>
        Already have an account? <Link to="/signin">Sign in</Link>
      </div>
    </div>
  )
}

export default SignUpPage