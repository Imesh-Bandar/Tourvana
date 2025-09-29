import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        <Link to="/" className="font-semibold text-blue-600">Tourvana</Link>
        <div className="flex items-center gap-4">
          <NavLink to="/search" className={({ isActive }) => isActive ? 'text-blue-600' : 'text-gray-600'}>
            Search
          </NavLink>
          {user ? (
            <div className="flex items-center gap-3">
              <NavLink to="/bookings" className={({ isActive }) => isActive ? 'text-blue-600' : 'text-gray-600'}>
                My Bookings
              </NavLink>
              <NavLink to="/profile" className={({ isActive }) => isActive ? 'text-blue-600' : 'text-gray-600'}>
                Profile
              </NavLink>
              {user.primary_role === 'admin' && (
                <NavLink to="/admin" className={({ isActive }) => isActive ? 'text-blue-600' : 'text-gray-600'}>
                  Admin
                </NavLink>
              )}
              {user.primary_role === 'event_manager' && (
                <NavLink to="/events" className={({ isActive }) => isActive ? 'text-blue-600' : 'text-gray-600'}>
                  Events
                </NavLink>
              )}
              {user.primary_role === 'hotel_manager' && (
                <NavLink to="/hotel" className={({ isActive }) => isActive ? 'text-blue-600' : 'text-gray-600'}>
                  Hotel
                </NavLink>
              )}
              <button onClick={logout} className="text-gray-600 hover:text-gray-900">Logout</button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <NavLink to="/login" className={({ isActive }) => isActive ? 'text-blue-600' : 'text-gray-600'}>
                Login
              </NavLink>
              <NavLink to="/signup" className={({ isActive }) => isActive ? 'text-blue-600' : 'text-gray-600'}>
                Signup
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

