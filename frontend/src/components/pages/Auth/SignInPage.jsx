import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'

function SignInPage() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [sp] = useSearchParams()
  const next = sp.get('next') || '/'
  const [email, setEmail] = useState('admin@tourvana.com')
  const [password, setPassword] = useState('Admin@123')

  const onSubmit = async (e) => {
    e.preventDefault()
    await login({ email, password })
    navigate(next)
  }

  return (
    <div className="max-w-md mx-auto p-4">
      <h1 className="text-xl font-semibold mb-4">Login</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input className="w-full border rounded px-3 py-2" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm mb-1">Password</label>
          <input className="w-full border rounded px-3 py-2" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        </div>
        <button disabled={loading} className="w-full bg-blue-600 text-white rounded py-2">{loading ? 'Logging in...' : 'Login'}</button>
      </form>
    </div>
  )
}

export default SignInPage