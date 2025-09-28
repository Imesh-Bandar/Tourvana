import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FaUsers, FaUserPlus, FaEdit, FaTrash, FaSearch, FaFilter, FaSignOutAlt, FaUserShield, FaChartBar, FaHome } from 'react-icons/fa';
import UserManagement from './UserManagement';
import Statistics from './Statistics';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <FaChartBar /> },
    { id: 'users', label: 'User Management', icon: <FaUsers /> },
    { id: 'providers', label: 'Provider Management', icon: <FaUserShield /> },
  ];

  return (
    <div className="admin-dashboard">
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <FaHome className="logo-icon" />
            {!sidebarCollapsed && <span>Tovana Admin</span>}
          </div>
          <button 
            className="toggle-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed ? '→' : '←'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
              title={sidebarCollapsed ? item.label : ''}
            >
              {item.icon}
              {!sidebarCollapsed && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            {!sidebarCollapsed && (
              <div className="user-details">
                <p className="user-name">{user?.firstName} {user?.lastName}</p>
                <p className="user-role">Administrator</p>
              </div>
            )}
          </div>
          <button className="logout-btn" onClick={logout} title="Logout">
            <FaSignOutAlt />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="content-header">
          <h1>
            {menuItems.find(item => item.id === activeTab)?.label || 'Dashboard'}
          </h1>
          <div className="header-actions">
            <span className="welcome-text">Welcome back, {user?.firstName}!</span>
          </div>
        </header>

        <div className="content-body">
          {activeTab === 'dashboard' && <Statistics />}
          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'providers' && (
            <div className="coming-soon">
              <FaUserShield />
              <h2>Provider Management</h2>
              <p>This feature is coming soon!</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;