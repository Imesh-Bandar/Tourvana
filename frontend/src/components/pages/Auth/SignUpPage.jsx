import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext.jsx'

function SignUpPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', contact_number: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register({ ...form, role: 'tourist' })
      navigate('/')
    } catch (err) {
      setError(err?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: '40px auto', padding: 16 }}>
      <h2>Sign Up</h2>
      {error && <div style={{ color: 'red', marginTop: 8 }}>{error}</div>}
      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
        <label>
          Name
          <input name="name" value={form.name} onChange={onChange} required />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={onChange} required />
        </label>
        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={onChange} required minLength={6} />
        </label>
        <label>
          Contact number
          <input name="contact_number" value={form.contact_number} onChange={onChange} />
        </label>
        <button disabled={loading} type="submit">{loading ? 'Creating account...' : 'Create account'}</button>
      </form>
      <p style={{ marginTop: 12 }}>Already have an account? <Link to="/signin">Sign in</Link></p>
    </div>
  )
}

export default SignUpPage