import React from 'react';
import { Link } from 'react-router-dom';

const Header = ({ user, onLogout }) => {
  return (
    <header className="bg-gray-800 text-white py-4">
      <div className="container">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold">
            Tovana
          </Link>
          
          <nav className="flex items-center gap-6">
            {user ? (
              <>
                <Link to="/explore" className="text-link">Explore</Link>
                <Link to="/bookings" className="text-link">Bookings</Link>
                <Link to="/trips" className="text-link">Trips</Link>
                <Link to="/messages" className="text-link">Messages</Link>
                <div className="flex items-center gap-4">
                  <span className="text-gray-300">🔔</span>
                  <span className="text-gray-300">👤</span>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="btn btn-outline btn-sm">
                      Admin
                    </Link>
                  )}
                  <button onClick={onLogout} className="btn btn-outline btn-sm">
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/explore" className="text-link">Explore</Link>
                <Link to="/support" className="text-link">Support</Link>
                <Link to="/login" className="btn btn-primary btn-sm">
                  Login
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;