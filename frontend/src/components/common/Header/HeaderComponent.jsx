import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'

function HeaderComponent() {
  const { token, user, logout } = useAuth()
  return (
    <header className="bg-white border-b">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-semibold text-gray-800">Tourvana</Link>
        <nav className="flex items-center gap-3 text-sm">
          {!token && (
            <>
              <Link className="px-3 py-1 rounded border" to="/signin">Login</Link>
              <Link className="px-3 py-1 rounded bg-blue-600 text-white" to="/signup">Sign up</Link>
            </>
          )}
          {token && (
            <>
              {user?.primary_role === 'admin' && (
                <Link className="px-3 py-1" to="/admin">Admin</Link>
              )}
              {user?.primary_role === 'event_manager' && (
                <Link className="px-3 py-1" to="/manager/events">Events</Link>
              )}
              {user?.primary_role === 'hotel_manager' && (
                <Link className="px-3 py-1" to="/hotel">Hotel</Link>
              )}
              <Link className="px-3 py-1" to="/bookings">Bookings</Link>
              <Link className="px-3 py-1" to="/profile">Profile</Link>
              <button className="px-3 py-1 rounded border" onClick={logout}>Logout</button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

export default HeaderComponent