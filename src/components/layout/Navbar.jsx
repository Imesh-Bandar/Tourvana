import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, Settings, Calendar, Hotel, Search, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, logout, isAdmin, isEventManager, isHotelManager } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const closeMenu = () => setIsOpen(false);

  const NavLink = ({ to, children, onClick }) => (
    <Link
      to={to}
      onClick={onClick || closeMenu}
      className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
    >
      {children}
    </Link>
  );

  const MobileNavLink = ({ to, children, icon: Icon, onClick }) => (
    <Link
      to={to}
      onClick={onClick || closeMenu}
      className="flex items-center space-x-3 text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
    >
      {Icon && <Icon className="h-5 w-5" />}
      <span>{children}</span>
    </Link>
  );

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-primary-600">Tourvana</h1>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {!isAuthenticated ? (
              <>
                <NavLink to="/login">Login</NavLink>
                <Link to="/signup">
                  <Button size="sm">Sign Up</Button>
                </Link>
              </>
            ) : (
              <>
                {/* Common authenticated links */}
                <NavLink to="/">Home</NavLink>
                <NavLink to="/search">
                  <Search className="h-4 w-4 inline mr-1" />
                  Search
                </NavLink>
                <NavLink to="/bookings">My Bookings</NavLink>

                {/* Role-specific links */}
                {isAdmin && (
                  <NavLink to="/admin">
                    <Users className="h-4 w-4 inline mr-1" />
                    Admin
                  </NavLink>
                )}

                {isEventManager && (
                  <NavLink to="/event-manager">
                    <Calendar className="h-4 w-4 inline mr-1" />
                    Events
                  </NavLink>
                )}

                {isHotelManager && (
                  <NavLink to="/hotel-manager">
                    <Hotel className="h-4 w-4 inline mr-1" />
                    Hotel
                  </NavLink>
                )}

                {/* User menu */}
                <div className="relative">
                  <div className="flex items-center space-x-2">
                    <NavLink to="/profile">
                      <User className="h-4 w-4 inline mr-1" />
                      Profile
                    </NavLink>
                    <Button variant="ghost" size="sm" onClick={handleLogout}>
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-500 hover:text-gray-700 focus:outline-none focus:text-gray-700"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
            {!isAuthenticated ? (
              <>
                <MobileNavLink to="/login" icon={User}>
                  Login
                </MobileNavLink>
                <MobileNavLink to="/signup">Sign Up</MobileNavLink>
              </>
            ) : (
              <>
                <div className="px-3 py-2 border-b border-gray-200">
                  <p className="text-sm text-gray-500">Welcome back,</p>
                  <p className="font-medium text-gray-900">{user?.name}</p>
                </div>

                <MobileNavLink to="/">Home</MobileNavLink>
                <MobileNavLink to="/search" icon={Search}>
                  Search
                </MobileNavLink>
                <MobileNavLink to="/bookings">My Bookings</MobileNavLink>

                {isAdmin && (
                  <MobileNavLink to="/admin" icon={Users}>
                    Admin Dashboard
                  </MobileNavLink>
                )}

                {isEventManager && (
                  <MobileNavLink to="/event-manager" icon={Calendar}>
                    Event Management
                  </MobileNavLink>
                )}

                {isHotelManager && (
                  <MobileNavLink to="/hotel-manager" icon={Hotel}>
                    Hotel Management
                  </MobileNavLink>
                )}

                <MobileNavLink to="/profile" icon={Settings}>
                  Profile Settings
                </MobileNavLink>

                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-3 text-red-600 hover:text-red-700 px-3 py-2 rounded-md text-base font-medium transition-colors w-full text-left"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};