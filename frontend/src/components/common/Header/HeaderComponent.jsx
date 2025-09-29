import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext.jsx'

function HeaderComponent() {
  const { user, logout, loading } = useAuth()

  return (
    <header style={{ display: 'flex', gap: 16, padding: 12, borderBottom: '1px solid #eee', alignItems: 'center' }}>
      <Link to="/">Home</Link>
      <Link to="/about">About</Link>
      <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
        {loading ? (
          <span>Loading...</span>
        ) : user ? (
          <>
            <span>Hi, {user.name}</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/signin">Sign in</Link>
            <Link to="/signup">Sign up</Link>
          </>
        )}
      </div>
    </header>
  )
}

export default HeaderComponent